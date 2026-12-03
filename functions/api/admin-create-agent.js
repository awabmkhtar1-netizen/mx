import { getUserFromRequest, hashPassword, json } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const u = await getUserFromRequest(request, env);
  if (!u) return json({ error: "غير مسجل" }, 401);

  const dbUser = await env.DB.prepare("SELECT role FROM users WHERE id = ?").bind(u.sub).first();
  if (!dbUser || dbUser.role !== 'super_admin') {
    return json({ error: "هذه الصلاحية للمدير الأعلى فقط" }, 403);
  }

  try {
    const { name, email, password } = await request.json();
    if (!name || !email || !password) return json({ error: "جميع الحقول مطلوبة" }, 400);

    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (existing) return json({ error: "البريد مسجل مسبقاً" }, 409);

    const hashedPassword = await hashPassword(password);
    
    await env.DB.prepare(
      "INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')"
    ).bind(crypto.randomUUID(), name, email, hashedPassword).run();

    return json({ ok: true });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
