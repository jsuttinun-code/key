# ระบบเบิก-คืนกุญแจ สโตร์ 10

1. แตก zip แล้วอัปโหลดไฟล์ข้างในทั้งหมด (โฟลเดอร์ api, public และ README.md) ขึ้น GitHub repo แบบ **Private**
2. vercel.com > Add New > Project > เลือก repo > Deploy (ไม่ต้องตั้งค่า build)
3. ในโปรเจกต์ เปิด Storage (หรือ Marketplace) > เพิ่ม Upstash for Redis > Connect กับโปรเจกต์นี้
4. Settings > Environment Variables เพิ่ม `APP_PIN` = รหัสที่ตั้งเอง (ควรยาว 8 ตัวขึ้นไป)
5. Deployments > Redeploy แล้วเปิดลิงก์ ใส่ PIN

ทุกเครื่องเห็นข้อมูลเดียวกัน หน้าจอรีเฟรชทุก 30 วินาที
ข้อมูลจากหน้าเดิมบน claude.ai จะไม่ถูกย้ายมา
