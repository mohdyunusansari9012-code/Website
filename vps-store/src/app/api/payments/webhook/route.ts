import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not configured.");
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 500 });
  }

  if (!signature) {
    return NextResponse.json({ error: "Missing signature header." }, { status: 400 });
  }

  const rawBody = await request.text();

  const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

  if (expectedSignature !== signature) {
    console.warn("Webhook signature mismatch.");
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const payload = JSON.parse(rawBody) as {
    event: string;
    payload: {
      payment?: { entity?: { id?: string; status?: string; order_id?: string } };
      order?: { entity?: { id?: string; status?: string } };
    };
  };

  const razorpayOrderId =
    payload.payload.payment?.entity?.order_id ?? payload.payload.order?.entity?.id ?? null;

  if (!razorpayOrderId) {
    return NextResponse.json({ error: "Order id not present." }, { status: 200 });
  }

  const order = await prisma.order.findFirst({
    where: { razorpayOrderId },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not tracked." }, { status: 200 });
  }

  let statusUpdate: OrderStatus | undefined;
  let noteMessage: string | undefined;

  switch (payload.event) {
    case "payment.captured":
    case "order.paid":
      statusUpdate = OrderStatus.PAID;
      noteMessage = "Payment captured via webhook.";
      break;
    case "payment.failed":
    case "order.payment.failed":
      statusUpdate = OrderStatus.FAILED;
      noteMessage = "Payment failed via webhook.";
      break;
    default:
      noteMessage = `Unhandled event: ${payload.event}`;
  }

  if (statusUpdate) {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: statusUpdate,
        razorpayPaymentId: payload.payload.payment?.entity?.id ?? order.razorpayPaymentId,
        notes: {
          ...(order.notes ?? {}),
          webhook: noteMessage,
        },
      },
    });
  } else if (noteMessage) {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        notes: {
          ...(order.notes ?? {}),
          webhook: noteMessage,
        },
      },
    });
  }

  return NextResponse.json({ received: true });
}
