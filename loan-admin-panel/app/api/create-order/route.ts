import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createSignature } from "../../lib/razorpay-signature";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { amount, currency, receipt } = body ?? {};

  if (!Number.isSafeInteger(amount) || amount < 100) {
    return NextResponse.json({ error: "Enter an integer amount of at least 100 paise." }, { status: 400 });
  }
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
    return NextResponse.json({ error: "Enter a three-letter currency code." }, { status: 400 });
  }
  if (typeof receipt !== "string" || !receipt.trim() || receipt.length > 40) {
    return NextResponse.json({ error: "Enter a receipt of 1 to 40 characters." }, { status: 400 });
  }

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    return NextResponse.json({ error: "Razorpay credentials are missing." }, { status: 500 });
  }

  try {
    const razorpay = new Razorpay({ key_id, key_secret });
    const order = await razorpay.orders.create({ amount, currency, receipt });
    const response = NextResponse.json({
      order_id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
    });

    // Bind verification to the order ID received directly from Razorpay.
    const signature = createSignature(`checkout-order:${order.id}`, key_secret);
    response.cookies.set(`razorpay_${order.id}`, `${order.id}.${signature}`, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/api/verify-payment",
      maxAge: 3600,
    });
    return response;
  } catch (error) {
    const status = (error as { statusCode?: number } | null)?.statusCode;
    if (status === 401 || status === 403) {
      return NextResponse.json({ error: "Razorpay authentication failed." }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to create a Razorpay order. Please try again." }, { status: 500 });
  }
}
