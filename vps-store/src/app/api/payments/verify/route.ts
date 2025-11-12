import crypto from "crypto";
import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyPaymentSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order || !order.razorpayOrderId) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === OrderStatus.PAID) {
      return NextResponse.json({ data: { status: order.status } });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Missing RAZORPAY_KEY_SECRET.");
    }

    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

      if (generatedSignature !== razorpaySignature || order.razorpayOrderId !== razorpayOrderId) {
      await prisma.order.update({
        where: { id: order.id },
        data: {
            status: OrderStatus.FAILED,
          razorpayPaymentId,
          razorpaySignature,
          notes: {
            ...(order.notes ?? {}),
            verification: "Signature mismatch",
          },
        },
      });

      return NextResponse.json({ error: "Signature mismatch." }, { status: 400 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
          status: OrderStatus.PAID,
        razorpayPaymentId,
        razorpaySignature,
      },
    });

    return NextResponse.json({ data: { status: updatedOrder.status } });
  } catch (error) {
    console.error("Failed to verify payment", error);
    return NextResponse.json({ error: "Unable to verify the payment." }, { status: 500 });
  }
}
