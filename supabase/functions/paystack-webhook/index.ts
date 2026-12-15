// Paystack → Paychase. Signature checked, each event processed once, every payment re-verified with Paystack.
import { admin, secret, verifyTx, confirmPayreq, applySubscription } from "../_shared/core.ts";

async function hmac512(key: string, body: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  const sig = req.headers.get("x-paystack-signature") ?? "";
  if (!secret() || sig !== await hmac512(secret(), raw)) return new Response("bad signature", { status: 401 });
  const ev = JSON.parse(raw); const d = ev.data ?? {};
  const key = `${ev.event}:${d.id ?? d.reference ?? d.subscription_code ?? crypto.randomUUID()}`;
  const { error } = await admin.from("webhook_events").insert({ id: key, event: ev.event, payload: ev });
  if (error && error.code === "23505") return new Response("duplicate");
  try {
    if (ev.event === "charge.success") {
      const v = await verifyTx(d.reference);
      if (v.ok) {
        const tx = v.body.data;
        if (tx?.metadata?.kind === "subscription" || tx?.plan) await applySubscription({ ...tx, metadata: tx.metadata?.kind ? tx.metadata : { kind: "subscription", ...(tx.metadata ?? {}) } });
        else await confirmPayreq(d.reference, tx);
      }
    } else if (ev.event === "subscription.create") {
      const bid = d.metadata?.business_id;
      if (bid) await admin.from("subscriptions").update({ paystack_subscription: d.subscription_code, current_period_end: d.next_payment_date ?? null }).eq("business_id", bid);
      else await admin.from("subscriptions").update({ paystack_subscription: d.subscription_code }).eq("paystack_customer", d.customer?.customer_code ?? "-");
    } else if (ev.event === "subscription.disable" || ev.event === "subscription.not_renew") {
      await admin.from("subscriptions").update({ status: ev.event === "subscription.disable" ? "cancelled" : "active" }).eq("paystack_subscription", d.subscription_code);
    } else if (ev.event === "invoice.payment_failed") {
      await admin.from("subscriptions").update({ status: "past_due" }).eq("paystack_subscription", d.subscription?.subscription_code ?? "-");
    }
  } catch (e) { console.error(e); return new Response("error", { status: 500 }); }   // Paystack retries
  return new Response("ok");
});
