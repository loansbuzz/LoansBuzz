"use client";

import Script from "next/script";
import { useState } from "react";

type PaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type CheckoutOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  retry: { enabled: boolean };
  modal: { ondismiss: () => void };
  handler: (payment: PaymentResponse) => Promise<void>;
};

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => {
      open: () => void;
      on: (event: "payment.failed", callback: () => void) => void;
    };
  }
}

const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

export default function RazorpayCheckout() {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ message: string; error?: boolean }>();

  async function startCheckout() {
    if (!key || !window.Razorpay || busy) return;

    setBusy(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: 100, currency: "INR", receipt: crypto.randomUUID() }),
      });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Could not create a payment order.");

      let verifying = false;
      let failed = false;
      const checkout = new window.Razorpay({
        key,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: "LoanAdmin",
        retry: { enabled: false },
        modal: {
          ondismiss: () => {
            if (verifying) return;
            if (!failed) setStatus({ message: "Checkout cancelled." });
            setBusy(false);
          },
        },
        handler: async (payment) => {
          verifying = true;
          setStatus({ message: "Verifying payment…" });
          try {
            const verification = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment),
            });
            if (!verification.ok || !(await verification.json()).success) {
              throw new Error("Verification failed.");
            }
            setStatus({ message: "Payment signature verified." });
          } catch {
            setStatus({ message: "Payment could not be verified. Check the Razorpay Dashboard before retrying.", error: true });
          } finally {
            setBusy(false);
          }
        },
      });
      checkout.on("payment.failed", () => {
        failed = true;
        setStatus({ message: "Payment failed. Close checkout and try again.", error: true });
      });
      checkout.open();
    } catch (error) {
      setStatus({ message: error instanceof Error ? error.message : "Could not open checkout.", error: true });
      setBusy(false);
    }
  }

  if (!key?.startsWith("rzp_test_")) return null;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onReady={() => setReady(Boolean(window.Razorpay))}
        onError={() => setStatus({ message: "Could not load Razorpay Checkout. Reload the page to try again.", error: true })}
      />
      <button
        type="button"
        onClick={startCheckout}
        disabled={!ready || busy}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {busy ? "Processing…" : "Pay ₹1 in test mode"}
      </button>
      {status && (
        <p role={status.error ? "alert" : "status"} className={`mt-3 text-sm ${status.error ? "text-red-700" : "text-slate-600"}`}>
          {status.message}
        </p>
      )}
    </section>
  );
}
