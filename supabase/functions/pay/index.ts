// Public link inside the QR and the shared payment link. No app needed by the customer.
// Pending → straight to Paystack checkout (business name and amount shown there; the amount cannot be changed).
// Expired or paid → a short message. After checkout, Paystack returns here and the payment is verified again.
import { admin, text, verifyTx, confirmPayreq, applySubscription } from "../_shared/core.ts";

const naira = (k: number) => "NGN " + (k / 100).toLocaleString("en-NG");
Deno.serve(async (req) => {
  const u = new URL(req.url);
  const ref = u.searchParams.get("reference") ?? u.searchParams.get("trxref");
  if (u.searchParams.get("s") === "1" && ref) {
    const v = await verifyTx(ref);
    const ok = v.ok && await applySubscription(v.body.data);
    return text(ok ? "Paychase: your plan is active. Go back to the app." : "Paychase: we could not confirm this payment yet. If you were charged, it will show in the app within a few minutes.");
  }
  const id = u.searchParams.get("r") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return text("Paychase: this payment link is not valid.", 404);
  const { data: pr } = await admin.from("payreqs").select("*, businesses(name)").eq("id", id).maybeSingle();
  if (!pr) return text("Paychase: this payment link is not valid.", 404);
  const shop = pr.businesses?.name || "the business";
  if (u.searchParams.get("done") === "1") {
    const v = await verifyTx(pr.reference);
    if (v.ok) { const r = await confirmPayreq(pr.reference, v.body.data); if (r.ok) return text(`Payment received. ${naira(pr.amount)} to ${shop}. Thank you.\nReference: ${pr.reference}`); }
    return text(`Paychase: the payment to ${shop} is not confirmed yet. If you were charged, ${shop} will see it within a few minutes.\nReference: ${pr.reference}`);
  }
  if (pr.status === "paid") return text(`Paid. ${naira(pr.amount)} to ${shop}.\nReference: ${pr.reference}`);
  if (pr.status === "cancelled") return text(`Paychase: ${shop} cancelled this payment request.`, 410);
  if (pr.status === "expired" || new Date(pr.expires_at) < new Date()) {
    if (pr.status === "pending") await admin.from("payreqs").update({ status: "expired" }).eq("id", id).eq("status", "pending");
    return text(`Paychase: this payment request has expired. Ask ${shop} for a new one.`, 410);
  }
  return new Response(null, { status: 302, headers: { Location: pr.authorization_url } });
});
