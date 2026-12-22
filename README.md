# Caldift

เว็บแอปติดตามแคลอรี่ สารอาหาร และตารางเวทเทรนนิ่ง (React 19 + Vite 8 + Tailwind CSS v4)

## เริ่มใช้งาน
```bash
npm install
npm run dev
```

## เชื่อมต่อ AI จริง (Gemini Backend API)
1. คัดลอก `.env.example` เป็น `.env`
2. ใส่ `GEMINI_API_KEY` (จาก https://aistudio.google.com/apikey) — **ห้ามขึ้นต้นด้วย `VITE_`**
3. รัน Backend API ควบคู่กับ Frontend:
   ```bash
   # Terminal 1 (Backend Proxy พอร์ต 8787)
   npm run dev:api

   # Terminal 2 (Frontend Vite พอร์ต 5173)
   npm run dev
   ```
- `GET /api/health` — ตรวจสถานะ API และว่าตั้งค่าคีย์แล้วหรือยัง
- `POST /api/nutrition/analyze` — วิเคราะห์แคลอรี่/สารอาหารจากข้อความ
- `POST /api/nutrition/suggest` — แนะนำเมนูไทยตามโควต้าแคลอรี่และโปรตีนที่เหลือ

> หากยังไม่เปิด Backend API หรือยังไม่ใส่ `GEMINI_API_KEY` แอปจะสลับไปใช้โหมดจำลอง (Mock Fallback) อัตโนมัติ

## เชื่อมต่อ Firebase (Auth + Firestore)
1. สร้างโปรเจคใน [Firebase Console](https://console.firebase.google.com/)
2. เปิดใช้งาน **Authentication → Google Sign-In**
3. สร้างฐานข้อมูล **Cloud Firestore** และนำกติกาจาก `firestore.rules` ไปวางใน Rules
4. คัดลอก Web App Config ลงใน `.env` (`VITE_FIREBASE_*`)
5. รีสตาร์ต `npm run dev` แล้วกดปุ่ม **Cloud** มุมขวาบนของแอปเพื่อเข้าสู่ระบบและซิงค์ข้ามเครื่อง
