import { createHmac, timingSafeEqual } from "node:crypto";

export function createSignature(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function matchesSignature(signature: string, expected: string) {
  return /^[a-f0-9]{64}$/i.test(signature) &&
    timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"));
}
