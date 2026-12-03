import { getUserFromRequest, json } from "./_utils.js";

export async function onRequestGet({ request, env }) {
  const u = await getUserFromRequest(request, env);
  if (!u) return json({ error: "غير مسجل" }, 401);

  const user = await env.DB.prepare("SELECT role FROM users WHERE id = ?").bind(u.sub).first();
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return json({ error: "غير مصرح" }, 403);
  }

  // لو سوبر أدمن يجيب الكل، لو أدمن يجيب بتاعه بس
  let query = "SELECT * FROM properties ORDER BY created_at DESC";
  let bindings = [];

  if (user.role === 'admin') {
    query = "SELECT * FROM properties WHERE user_id = ? ORDER BY created_at DESC";
    bindings.push(u.sub);
  }

  const { results } = await env.DB.prepare(query).bind(...bindings).all();
  return json(results);
}
