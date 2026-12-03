import { getUserFromRequest, json } from "./_utils.js";

export async function onRequestPost({ request, env }) {
  const u = await getUserFromRequest(request, env);
  if (!u) return json({ error: "غير مسجل" }, 401);

  const user = await env.DB.prepare("SELECT role FROM users WHERE id = ?").bind(u.sub).first();
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return json({ error: "غير مصرح لك" }, 403);
  }

  try {
    const data = await request.json();
    
    if (user.role === 'super_admin') {
      await env.DB.prepare(
        `UPDATE properties SET title=?, short=?, location=?, district=?, price=?, area=?, rooms=?, baths=?, floor=?, year=?, status=?, finishing=?, elevator=?, parking=?, description=?, long_description=?, images=?, video=?, contact_phone=?, updated_at=? WHERE id=?`
      ).bind(data.title, data.short, data.location, data.district, data.price, data.area, data.rooms, data.baths, data.floor, data.year, data.status, data.finishing, data.elevator, data.parking, data.description, data.long_description, data.images, data.video, data.contact_phone, new Date().toISOString(), data.id).run();
    } else {
      await env.DB.prepare(
        `UPDATE properties SET title=?, short=?, location=?, district=?, price=?, area=?, rooms=?, baths=?, floor=?, year=?, status=?, finishing=?, elevator=?, parking=?, description=?, long_description=?, images=?, video=?, contact_phone=?, updated_at=? WHERE id=? AND user_id=?`
      ).bind(data.title, data.short, data.location, data.district, data.price, data.area, data.rooms, data.baths, data.floor, data.year, data.status, data.finishing, data.elevator, data.parking, data.description, data.long_description, data.images, data.video, data.contact_phone, new Date().toISOString(), data.id, u.sub).run();
    }

    return json({ ok: true });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
