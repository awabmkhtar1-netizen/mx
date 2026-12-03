import { getUserFromRequest, json } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const u = await getUserFromRequest(request, env);
  if (!u) return json({ error: "غير مسجل" }, 401);

  const user = await env.DB.prepare("SELECT role FROM users WHERE id = ?").bind(u.sub).first();
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return json({ error: "غير مصرح لك بالدخول" }, 403);
  }

  try {
    const data = await request.json();
    const id = crypto.randomUUID();

  // ... (أول الكود زي ما هو)
    await env.DB.prepare(
      `INSERT INTO properties (id, user_id, title, short, location, district, price, area, rooms, baths, floor, year, status, finishing, elevator, parking, description, long_description, images, video, contact_phone, category, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      id, u.sub, data.title, data.short, data.location, data.district, data.price, data.area, data.rooms, data.baths, data.floor, data.year, data.status, data.finishing, data.elevator, data.parking, data.description, data.long_description, data.images, data.video, data.contact_phone, data.category, new Date().toISOString()
    ).run();
// ... (باقي الكود زي ما هو)
    return json({ ok: true, id });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
