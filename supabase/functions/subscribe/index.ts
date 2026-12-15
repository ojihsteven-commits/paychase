// POST {business_id, plan} — owner only. Starts a Paystack checkout on the plan's Paystack plan code.
import { admin, cors, json, userFrom, roleOf, paystack, SB_URL } from "../_shared/core.ts";

/* Paystack plans are found by name, or created on first use, so no plan codes need copying by hand.
   Monthly price in kobo can be overridden with PAYCHASE_PRICE_PRO / PAYCHASE_PRICE_BUSINESS. */
const PRICE: Record<string, number> = { pro: Number(Deno.env.get("PAYCHASE_PRICE_PRO") ?? 300000), business: Number(Deno.env.get("PAYCHASE_PRICE_BUSINESS") ?? 1000000) };
async function ensurePlan(plan: string) {
  const name = plan === "business" ? "Paychase Business (monthly)" : "Paychase Pro (monthly)";
  const list = await paystack("/plan?perPage=100");
  const hit = (list.body?.data ?? []).find((p: any) => p.name === name && p.interval === "monthly" && Number(p.amount) === PRICE[plan]);
  if (hit) return hit.plan_code as string;
  const made = await paystack("/plan", { method: "POST", body: JSON.stringify({ name, interval: "monthly", amount: PRICE[plan], currency: "NGN" }) });
  return made.ok ? made.body.data.plan_code as string : "";
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const user = await userFrom(req); if (!user) return json({ error: "sign in" }, 401);
    const { business_id, plan } = await req.json();
    if ((await roleOf(business_id, user.id)) !== "owner") return json({ error: "only the owner" }, 403);
    if (!["pro", "business"].includes(plan)) return json({ error: "bad plan" }, 400);
    const code = Deno.env.get(plan === "business" ? "PAYSTACK_PLAN_BUSINESS" : "PAYSTACK_PLAN_PRO") || await ensurePlan(plan);
    if (!code) return json({ error: "plan not set up" }, 400);
    const domain = Deno.env.get("PAYCHASE_EMAIL_DOMAIN") ?? "paychase.app";
    const email = user.email || `owner-${business_id.slice(0, 8)}@${domain}`;
    const init = await paystack("/transaction/initialize", { method: "POST", body: JSON.stringify({
      email, plan: code, amount: 100, callback_url: `${SB_URL}/functions/v1/pay?s=1`, metadata: { kind: "subscription", business_id, plan } }) });
    if (!init.ok) return json({ error: "paystack", detail: init.body?.message ?? "" }, 502);
    await admin.from("subscriptions").update({ updated_at: new Date().toISOString() }).eq("business_id", business_id);
    return json({ url: init.body.data.authorization_url });
  } catch (e) { return json({ error: String(e) }, 500); }
});
