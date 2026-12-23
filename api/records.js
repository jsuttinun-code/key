const K = require('../public/keys.js');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const all = async () => (await redis('HVALS', 'keys10:r')).map(JSON.parse);
const put = r => redis('HSET', 'keys10:r', r.id, JSON.stringify(r));
const text = v => String(v || '').trim().slice(0, 200);

module.exports = async (req, res) => {
  const send = (code, data) => res.status(code).json(data);
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return send(500, { error: 'ยังไม่ได้ตั้งค่าฐานข้อมูล' });
  if (process.env.APP_PIN && req.headers['x-pin'] !== encodeURIComponent(process.env.APP_PIN)) return send(401, { error: 'รหัสไม่ถูกต้อง' });
  try {
    if (req.method === 'GET') {
      const id = req.query.photo;
      if (id) return send(200, { photo: await redis('GET', 'keys10:p:' + text(id)) });
      return send(200, { records: await all() });
    }
    const b = req.body || {};
    // ล็อกกันสองเครื่องเบิกกุญแจดอกเดียวกันพร้อมกัน
    if (!await redis('SET', 'keys10:lock', '1', 'NX', 'EX', '10')) return send(409, { error: 'มีเครื่องอื่นกำลังบันทึก กรุณากดอีกครั้ง' });
    try {
      const list = await all();
      if (b.action === 'borrow') {
        const keys = [...new Set(Array.isArray(b.keys) ? b.keys : [])];
        if (!keys.length || !text(b.who) || !text(b.duty)) return send(400, { error: 'ข้อมูลไม่ครบ' });
        if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.photo) || b.photo.length > 300000) return send(400, { error: 'รูปไม่ถูกต้อง' });
        for (const id of keys) {
          const k = K.find(x => x.id === id);
          if (!k || list.filter(r => !r.back && r.keys.includes(id)).length >= k.q) return send(409, { error: 'กุญแจ ' + text(id) + ' ถูกเบิกหมดแล้ว' });
        }
        const id = String(Date.now());
        await redis('SET', 'keys10:p:' + id, b.photo);
        await put({ id, at: Date.now(), keys, who: text(b.who), dept: text(b.dept), duty: text(b.duty), note: text(b.note) });
      } else if (b.action === 'return') {
        const r = list.find(x => x.id === b.id);
        if (!r || r.back) return send(409, { error: 'รายการนี้คืนแล้วหรือไม่พบ' });
        if (!text(b.bwho) || !text(b.bduty)) return send(400, { error: 'ข้อมูลไม่ครบ' });
        const code = process.env.RETURN_PIN;
        if (!code) return send(500, { error: 'ยังไม่ได้ตั้ง RETURN_PIN ใน Vercel' });
        if (Number(await redis('GET', 'keys10:fail')) >= 10) return send(429, { error: 'ใส่รหัสผิดหลายครั้ง รอ 10 นาที' });
        if (text(b.rpin) !== code.trim()) {
          await redis('INCR', 'keys10:fail');
          await redis('EXPIRE', 'keys10:fail', '600');
          return send(403, { error: 'รหัสคืนกุญแจไม่ถูกต้อง' });
        }
        await put({ ...r, back: Date.now(), bwho: text(b.bwho), bduty: text(b.bduty) });
      } else return send(400, { error: 'คำสั่งไม่ถูกต้อง' });
      send(200, { ok: true });
    } finally {
      await redis('DEL', 'keys10:lock');
    }
  } catch (e) {
    console.error(e);
    send(500, { error: 'ฐานข้อมูลขัดข้อง ลองใหม่อีกครั้ง' });
  }
};
