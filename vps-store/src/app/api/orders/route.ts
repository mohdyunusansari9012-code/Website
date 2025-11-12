import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validators";
import { getRazorpayInstance, getRazorpayKeyId } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const {
      planId,
      billingCycle,
      customerEmail,
      customerName,
      customerPhone,
      companyName,
      notes,
      redirectUrl,
    } = parsed.data;

    const plan = await prisma.plan.findUnique({ where: { id: planId } });

    if (!plan || !plan.isActive) {
      return NextResponse.json({ error: "Selected plan is unavailable." }, { status: 404 });
    }

    const amount = billingCycle === "MONTHLY" ? plan.priceMonthly : plan.priceYearly;
    const order = await prisma.order.create({
      data: {
        planId: plan.id,
        amount,
        billingCycle,
        customerEmail,
        customerName,
        customerPhone,
        companyName: companyName || null,
        notes: notes ? { message: notes } : undefined,
      },
      select: {
        id: true,
        amount: true,
        currency: true,
      },
    });

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: order.amount * 100,
      currency: order.currency,
      receipt: order.id,
      notes: {
        plan: plan.name,
        billingCycle,
        customerEmail,
        customerPhone,
      },
      payment_capture: 1,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: {
        razorpayOrderId: razorpayOrder.id,
      },
    });

    return NextResponse.json({
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        razorpayOrderId: razorpayOrder.id,
        razorpayKeyId: getRazorpayKeyId(),
        redirectUrl: redirectUrl ?? null,
        plan: {
          name: plan.name,
          slug: plan.slug,
          billingCycle,
        },
      },
    });
  } catch (error) {
    console.error("Failed to create order", error);
    return NextResponse.json({ error: "Unable to create order. Try again later." }, { status: 500 });
  }
}
