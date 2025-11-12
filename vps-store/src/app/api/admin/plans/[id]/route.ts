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

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    requireAdmin();
    const body = await request.json();
    const parsed = upsertPlanSchema.safeParse({ ...body, id: params.id });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const { features = [], ...rest } = parsed.data;

    const plan = await prisma.plan.update({
      where: { id: params.id },
      data: {
        ...rest,
        features,
      },
    });

    return NextResponse.json({ data: plan });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Slug must be unique." }, { status: 409 });
    }

    console.error("Failed to update plan", error);
    return NextResponse.json({ error: "Unable to update plan." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    requireAdmin();

    await prisma.plan.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json(
        { error: "Cannot delete plan with linked orders. Disable instead." },
        { status: 409 },
      );
    }

    console.error("Failed to delete plan", error);
    return NextResponse.json({ error: "Unable to delete plan." }, { status: 500 });
  }
}
