// POST {business_id, pay_id, amount (kobo), description, items, person_id, debt_id, kind:'qr'|'link'}
// Creates a Paystack transaction for a fixed amount and returns the Paychase link the QR points at.
import { admin, cors, json, userFrom, roleOf, planOf, rank, paystack, SB_URL } from "../_shared/core.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const user = await userFrom(req); if (!user) return json({ error: "sign in" }, 401);
    const b = await req.json();
    const role = await roleOf(b.business_id, user.id);
    if (!role || role === "accountant") return json({ error: "not allowed" }, 403);
    if (rank(await planOf(b.business_id)) < 2) return json({ error: "pro plan needed" }, 402);
    const amount = Math.round(Number(b.amount));
    if (!Number.isInteger(amount) || amount < 100 || amount > 10_000_000_00) return json({ error: "bad amount" }, 400);
    if (typeof b.pay_id !== "string" || !b.pay_id) return json({ error: "pay_id" }, 400);
    const minutes = b.kind === "link" ? 7 * 24 * 60 : 30;
    const id = crypto.randomUUID();
    const reference = "PC" + id.replace(/-/g, "").slice(0, 14).toUpperCase();
    const { data: biz } = await admin.from("businesses").select("name").eq("id", b.business_id).single();
    const domain = Deno.env.get("PAYCHASE_EMAIL_DOMAIN") ?? "paychase.app";
    const init = await paystack("/transaction/initialize", { method: "POST", body: JSON.stringify({
      email: `${reference.toLowerCase()}@${domain}`, amount, currency: "NGN", reference,
      callback_url: `${SB_URL}/functions/v1/pay?r=${id}&done=1`,
      metadata: { payreq_id: id, business_id: b.business_id, pay_id: b.pay_id, kind: "payreq",
        custom_fields: [{ display_name: "Business", variable_name: "business", value: biz?.name ?? "" }, { display_name: "For", variable_name: "for", value: String(b.description ?? "").slice(0, 120) }] },
    }) });
    if (!init.ok) return json({ error: "paystack", detail: init.body?.message ?? "" }, 502);
    const expires_at = new Date(Date.now() + minutes * 60_000).toISOString();
    const { error } = await admin.from("payreqs").insert({ id, business_id: b.business_id, created_by: user.id, pay_id: b.pay_id, person_id: b.person_id ?? null, debt_id: b.debt_id ?? null,
      amount, description: String(b.description ?? "").slice(0, 200), items: b.items ?? null, reference, authorization_url: init.body.data.authorization_url, expires_at });
    if (error) return json({ error: error.message }, 500);
    return json({ id, reference, url: `${SB_URL}/functions/v1/pay?r=${id}`, expires_at });
  } catch (e) { return json({ error: String(e) }, 500); }
});
