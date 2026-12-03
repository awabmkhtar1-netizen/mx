import { getUserFromRequest, json } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const u = await getUserFromRequest(request, env);
  if (!u) return json({ error: "غير مسجل" }, 401);

  const user = await env.DB.prepare("SELECT role FROM users WHERE id = ?").bind(u.sub).first();
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return json({ error: "غير مصرح لك بالحذف" }, 403);
  }

  try {
    const { id } = await request.json();
    
    // لو المدير الأعلى، امسح أي شقة. لو مدير عادي، امسح شقته فقط
    if (user.role === 'super_admin') {
      await env.DB.prepare("DELETE FROM properties WHERE id = ?").bind(id).run();
    } else {
      await env.DB.prepare("DELETE FROM properties WHERE id = ? AND user_id = ?").bind(id, u.sub).run();
    }
    
    return json({ ok: true });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
