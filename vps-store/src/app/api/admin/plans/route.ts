import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { upsertPlanSchema } from "@/lib/validators";
import { verifyAdminSessionToken } from "@/lib/auth";

function requireAdmin() {
  const token = cookies().get("admin-auth")?.value;
  const session = verifyAdminSessionToken(token);

  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  return session;
}

export async function GET() {
  try {
    requireAdmin();

    const plans = await prisma.plan.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: plans });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    console.error("Failed to fetch plans", error);
    return NextResponse.json({ error: "Unable to fetch plans." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    requireAdmin();
    const body = await request.json();
    const parsed = upsertPlanSchema
      .extend({
        id: upsertPlanSchema.shape.id.optional(),
      })
      .safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const { features = [], ...rest } = parsed.data;

    const plan = await prisma.plan.create({
      data: {
        ...rest,
        features,
      },
    });

    return NextResponse.json({ data: plan }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Slug must be unique." }, { status: 409 });
    }

    console.error("Failed to create plan", error);
    return NextResponse.json({ error: "Unable to create plan." }, { status: 500 });
  }
}
