// Shared by the Paychase Edge Functions. Secrets live only here (Edge Function secrets), never in the app.
import { createClient } from "npm:@supabase/supabase-js@2";

export const SB_URL = Deno.env.get("SUPABASE_URL")!;
export const admin = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
export const PAYSTACK = "https://api.paystack.co";
export const secret = () => Deno.env.get("PAYSTACK_SECRET_KEY") ?? "";
export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};
export const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
export const text = (s: string, status = 200) => new Response(s, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
const RANK: Record<string, number> = { free: 1, pro: 2, business: 3 };
export const rank = (p: string) => RANK[p] ?? 1;

export async function userFrom(req: Request) {
  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await admin.auth.getUser(jwt);
  return data.user ?? null;
}
export async function roleOf(bid: string, uid: string) {
  const { data } = await admin.from("memberships").select("role,active").eq("business_id", bid).eq("user_id", uid).maybeSingle();
  return data && data.active ? data.role as string : null;
}
export async function planOf(bid: string) {
  const { data: s } = await admin.from("subscriptions").select("*").eq("business_id", bid).maybeSingle();
  if (!s) return "free";
  const today = new Date().toISOString().slice(0, 10);
  if (s.trial_plan && s.trial_until && s.trial_until >= today && rank(s.trial_plan) > rank(s.plan)) return s.trial_plan;
  if (s.plan !== "free" && s.status === "active" && (!s.current_period_end || new Date(s.current_period_end) > new Date())) return s.plan;
  return "free";
}
export async function paystack(path: string, init: RequestInit = {}) {
  const r = await fetch(PAYSTACK + path, { ...init, headers: { Authorization: `Bearer ${secret()}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok && body.status === true, body };
}
export const verifyTx = (reference: string) => paystack(`/transaction/verify/${encodeURIComponent(reference)}`);

/* One confirmation path for webhook and callback: idempotent, never downgrades a paid request,
   writes exactly one pstate record (its id is derived from the request id). */
export async function confirmPayreq(reference: string, tx: any) {
  const { data: pr } = await admin.from("payreqs").select("*").eq("reference", reference).maybeSingle();
  if (!pr) return { ok: false, why: "unknown reference" };
  if (pr.status === "paid") return { ok: true, pr, already: true };
  if (tx?.status !== "success") return { ok: false, why: "not successful" };
  if (Number(tx.amount) < Number(pr.amount) || String(tx.currency || "NGN") !== pr.currency) return { ok: false, why: "amount mismatch" };
  const { data: up } = await admin.from("payreqs").update({ status: "paid", paid_at: new Date().toISOString(), paid_amount: tx.amount, channel: tx.channel ?? null })
    .eq("id", pr.id).in("status", ["pending", "expired", "cancelled"]).select().maybeSingle();
  if (!up) return { ok: true, pr, already: true };
  const at = Date.now();
  const id = "pst_" + pr.id;
  const body = { id, t: "pstate", payId: pr.pay_id, state: "Confirmed", source: "paystack", ref: reference, channel: tx.channel ?? null, at };
  await admin.from("records").upsert({ business_id: pr.business_id, id, t: "pstate", body, at, upd: 0, created_by: pr.created_by }, { onConflict: "business_id,id", ignoreDuplicates: true });
  return { ok: true, pr: up };
}
export async function applySubscription(tx: any) {
  const md = tx?.metadata ?? {};
  const bid = md.business_id; const plan = md.plan;
  if (md.kind !== "subscription" || !bid || !["pro", "business"].includes(plan) || tx.status !== "success") return false;
  const end = new Date(Date.now() + 31 * 864e5).toISOString();
  await admin.from("subscriptions").update({ plan, status: "active", current_period_end: end, paystack_customer: tx.customer?.customer_code ?? null, updated_at: new Date().toISOString() }).eq("business_id", bid);
  return true;
}
