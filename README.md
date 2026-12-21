# X ฉีดปลวก — เวอร์ชันเว็บ

ไฟล์ `index.html` ไฟล์เดียว เปิดได้ทั้งบนคอมพิวเตอร์และมือถือ

- ยังไม่ใส่ค่า Firebase = **โหมดทดลอง** เก็บข้อมูลในเบราว์เซอร์เครื่องนั้นเท่านั้น
- ใส่ค่า Firebase แล้ว = ข้อมูลเก็บบนคลาวด์ ล็อกอินด้วย Google และเปิดจากที่ไหนก็ได้

ข้อมูลของเว็บแยกจากโปรแกรมบนเครื่อง ย้ายข้อมูลไปมาได้ด้วยไฟล์ `customers.csv` / `jobs.csv` (ปุ่ม "ข้อมูลร้าน" > นำเข้า/ส่งออก CSV)

## ตั้งค่า Firebase
1. https://console.firebase.google.com > Add project (เช่น `x-termite`)
2. Build > Authentication > Get started > Sign-in method > เปิด **Google**
3. Authentication > Settings > Authorized domains > Add domain: `<ชื่อผู้ใช้ GitHub>.github.io`
4. Build > Firestore Database > Create database (โหมด production, ภูมิภาค asia-southeast1)
5. Firestore > Rules > วางเนื้อหาไฟล์ `firestore.rules` แก้อีเมลให้เป็นของคนที่ใช้ระบบ > Publish
6. Project settings > Your apps > Web (</>) > คัดลอก `firebaseConfig` มาใส่ใน `FIREBASE_CONFIG` ใน index.html
