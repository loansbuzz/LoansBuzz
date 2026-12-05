import { NextRequest, NextResponse } from "next/server";
import { createSignature, matchesSignature } from "../../lib/razorpay-signature";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};

  if (
    typeof razorpay_order_id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(razorpay_order_id) ||
    typeof razorpay_payment_id !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(razorpay_payment_id) ||
    typeof razorpay_signature !== "string" || !razorpay_signature
  ) {
    return NextResponse.json({ error: "Payment verification fields are missing or invalid." }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Razorpay credentials are missing." }, { status: 500 });
  }

  const [orderId, orderSignature] = request.cookies.get(`razorpay_${razorpay_order_id}`)?.value.split(".") ?? [];
  if (
    orderId !== razorpay_order_id ||
    !orderSignature ||
    !matchesSignature(orderSignature, createSignature(`checkout-order:${orderId}`, secret))
  ) {
    return NextResponse.json({ error: "Checkout order is missing or invalid." }, { status: 400 });
  }

  const expected = createSignature(`${orderId}|${razorpay_payment_id}`, secret);
  if (!matchesSignature(razorpay_signature, expected)) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
