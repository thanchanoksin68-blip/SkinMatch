# SkinMatch (สกินแมตช์) — เว็บไซต์แนะนำสกินแคร์เฉพาะบุคคลและคัดกรองสารก่อภูมิแพ้

โครงงานเว็บแอปพลิเคชันแบบแยกส่วน **หน้าบ้าน (Frontend)** และ **หลังบ้าน (Backend REST API)** อย่างชัดเจน พร้อมระบบควบคุมสิทธิ์ตามบทบาท **RBAC (Role-Based Access Control)** การยืนยันตัวตนสมาชิกผ่าน **LINE Login (OAuth 2.0)** และระบบจัดการหลังบ้านสำหรับผู้ดูแลระบบ (`admin` / `1234`)

---

## โครงสร้างโปรเจกต์ (Project Architecture)

```text
Final205_BF/
├── frontend/                   # หน้าบ้าน: React 19 + Vite + Tailwind CSS (Port 5173)
│   ├── src/
│   │   ├── components/         # Navbar, Footer, ProductCard, ProductBottleArt
│   │   ├── context/            # AuthContext (JWT + RBAC Role Management)
│   │   ├── pages/              # Home, SkinQuiz, Catalog, ProductDetail, Ingredients, MyRoutine, Login, Admin*
│   │   └── services/           # Centralized REST API Client
│   └── .env                    # VITE_API_URL=http://localhost:4000/api
│
├── backend/                    # หลังบ้าน: Node.js + Express REST API + JWT (Port 4000)
│   ├── database/
│   │   └── skincare_db.sql     # ไฟล์ SQL Schema & Seed สำหรับนำเข้า XAMPP / MySQL Port 3307
│   ├── src/
│   │   ├── config/db.js        # MySQL Port 3307 Connection + Auto Migration & Seed
│   │   ├── middleware/auth.js  # JWT Authentication & RBAC Middleware (authorizeRoles)
│   │   ├── services/           # Personalized Recommendation & Budget Routine Engine
│   │   └── routes/             # authRoutes, productRoutes, recommendationRoutes, memberRoutes, adminRoutes
│   ├── .env                    # ตั้งค่า DB Port 3307, Admin Login และ LINE Channel ID/Secret
│   └── .env.example            # ตัวอย่างไฟล์ Environment Variables
│
└── docs/
    ├── PROJECT_REPORT.md       # เอกสารรายงานโครงงานครบทั้ง 4 หัวข้อ
    └── screenshots/            # ภาพหน้าจอจริงของเว็บไซต์ทั้งฝั่งผู้ใช้และฝั่ง Admin
```

---

## วิธีรันระบบ (Quick Start)

### 1. รันฝั่ง Backend API (พอร์ต `4000`)
```bash
cd backend
npm install
npm start
```
- API ทำงานที่: `http://localhost:4000/api/health`
- ตั้งค่า Callback URL ใน LINE Developers Console เป็น: `http://localhost:4000/api/auth/line/callback`

### 2. รันฝั่ง Frontend Web App (พอร์ต `5173`)
```bash
cd frontend
npm install
npm run dev
```
- หน้าบ้าน (Storefront): `http://localhost:5173`
- หลังบ้าน (Admin Portal): `http://localhost:5173/admin/login` (ชื่อผู้ใช้ `admin` / รหัสผ่าน `1234`)

---

## หมายเหตุสำหรับการเชื่อมต่อ MySQL 8.4 บนพอร์ต `3307`
หากบัญชี `admin` ใน MySQL 8.4 ถูกสร้างไว้ด้วยปลั๊กอินรุ่นเก่า (`mysql_native_password`) สามารถอัปเกรดปลั๊กอินด้วยคำสั่ง SQL ด้านล่างใน phpMyAdmin / MySQL Client เพื่อให้เชื่อมต่อตรงเข้า `skincare_db` ทันที (หรือนำเข้าไฟล์ `backend/database/skincare_db.sql`):

```sql
ALTER USER 'admin'@'%' IDENTIFIED WITH caching_sha2_password BY '1234';
ALTER USER 'admin'@'localhost' IDENTIFIED WITH caching_sha2_password BY '1234';
FLUSH PRIVILEGES;
```
