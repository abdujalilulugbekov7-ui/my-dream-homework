# MY DREAM HOMEWORK — Zamonaviy Maktab Platformasi

> **“Orzularing sari har bir vazifa — bir qadam!”**

**MY DREAM HOMEWORK** — o‘quvchilar, o‘qituvchilar va maktab rahbariyatini (direktor) yagona tizimda birlashtiruvchi to‘liq funksional **MERN Stack** (MongoDB, Express.js, React.js, Node.js) maktab platformasi.

---

## Asosiy imkoniyatlar

### 1. Bosh sahifa (Landing Page)
- Oltin va qizil rangli **MY DREAM HOMEWORK** brend logotipi va shiori.
- “Biz haqimizda” va “Platforma imkoniyatlari” bo‘limlari.
- Uchta rol (O‘quvchi, O‘qituvchi, Direktor) imkoniyatlari tavsifi.
- Katta **KIRISH** tugmasi va ro‘yxatdan o‘tish imkoniyati.

### 2. Uchta foydalanuvchi paneli (RBAC bilan himoyalangan)

- **O‘quvchi paneli (`/student`)**:
  - **Bosh sahifa**: kunlik darslar, kutilayotgan vazifalar, o‘rtacha ball, bildirishnomalar.
  - **Uy vazifalarim**: vazifalarni holati bo‘yicha filtrlash, o‘qituvchi faylini yuklab olish, fayl va izoh bilan topshirish, qo‘yilgan ball va ustoz izohini ko‘rish.
  - **Dars jadvali**: Dushanbadan Shanbagacha haftalik dars jadvali.
  - **Testlar**: taymerli onlayn testlarni yechish va darhol natija olish.
  - **Natijalarim**: fanlar kesimidagi ko‘rsatkichlar va barcha baholar jadvali.
  - **Bildirishnomalar**: yangi vazifalar, baholar, testlar va maktab e’lonlari.
  - **Profil**: shaxsiy ma’lumotlar, avatar rangi va parolni xavfsiz o‘zgartirish.

- **O‘qituvchi paneli (`/teacher`)**:
  - **Bosh sahifa**: tezkor ko‘rsatkichlar va tekshirilmagan ishlar navbati.
  - **Vazifa yaratish**: sinf, fan, muddat, maksimal ball belgilash va fayl biriktirish (o‘quvchilarga avtomatik bildirishnoma yuboriladi).
  - **Vazifalarim**: yaratilgan vazifalarni tahrirlash, o‘chirish va topshirish statistikasi.
  - **O‘quvchilar ishlari**: topshirilgan fayllarni yuklab olish, ball qo‘yish va izoh qoldirish.
  - **Sinflarim**: maktab sinflari va o‘quvchilar ro‘yxati.
  - **Test yaratish**: ko‘p savolli testlar tuzish, faollashtirish/to‘xtatish va o‘quvchi natijalarini ko‘rish.
  - **Natijalar**: baholangan uy vazifalari va testlar jurnali.
  - **E'lonlar**: sinf yoki barcha o‘quvchilar uchun e’lonlar joylash.

- **Direktor paneli (`/director`)**:
  - **Boshqaruv markazi**: maktabning umumiy KPI ko‘rsatkichlari va maktab e’lonlarini berish.
  - **O‘quvchilar / O‘qituvchilar**: to‘liq CRUD (qo‘shish, tahrirlash, qidirish, faolsizlantirish, o‘chirish).
  - **Sinflar**: sinf yaratish, sinf rahbarini tayinlash va har bir sinf uchun haftalik dars jadvalini tuzish.
  - **Fanlar**: fanlar katalogini boshqarish.
  - **Vazifalar nazorati**: barcha sinf va o‘qituvchilar bo‘yicha topshirish va baholash monitoringi.
  - **Hisobotlar**: sinflar, o‘qituvchilar va fanlar kesimidagi hisobot (CSV eksport va chop etish imkoniyati bilan).
  - **Statistikalar**: fanlar reytingi, baholar taqsimoti va sinflar faolligi grafiklari.

---

## Texnologiyalar

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `multer`, `express-validator`
- **Frontend**: React 18, React Router v6, Axios, Tailwind CSS, Lucide Icons, Vite

---

## Loyiha tuzilmasi

```text
my-dream-homework/
├── backend/
│   ├── config/          # MongoDB ulanish sozlamalari
│   ├── controllers/     # Auth, Student, Teacher, Director, Announcement, Notification
│   ├── middleware/      # JWT autentifikatsiya, RBAC, Multer, validatsiya, xatolar
│   ├── models/          # Mongoose sxemalari (User, Class, Subject, Homework, Submission, Test, TestAttempt, Announcement, Notification)
│   ├── routes/          # Express API marshrutlari
│   ├── uploads/         # Yuklangan fayllar papkasi
│   ├── utils/           # Boshlang‘ich ma'lumotlar (seed)
│   ├── .env             # Muhit o‘zgaruvchilari
│   └── server.js        # Backend asosiy kirish nuqtasi
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance va interceptorlar
│   │   ├── components/  # Umumiy UI komponentlar va DashboardLayout
│   │   ├── context/     # AuthContext va ToastContext
│   │   ├── pages/       # Landing, Login, Student, Teacher, Director sahifalari
│   │   └── utils/       # Sana va formatlash yordamchilari
│   └── vite.config.js   # Vite va API proksi sozlamalari
└── README.md
```

---

## Ishga tushirish bo‘yicha qo‘llanma

### Talablar
- **Node.js** (v18 yoki undan yuqori)
- **MongoDB** (mahalliy `mongodb://127.0.0.1:27017` yoki MongoDB Atlas)

### Tezkor ishga tushirish (Bitta buyruq bilan)

Loyihaning asosiy papkasidan:
```bash
npm run install:all
npm run dev
```
Ushbu buyruq MongoDB (agar mahalliy o‘rnatilgan va hali ishga tushmagan bo‘lsa), Backend (`http://localhost:5000`) va Frontend (`http://localhost:5173`) serverlarini birgalikda ishga tushiradi.

Boshqa foydali root skriptlar:
- `npm run dev:backend` — faqat backendni ishga tushirish
- `npm run dev:frontend` — faqat frontendni ishga tushirish
- `npm run build` — frontendni production uchun yig‘ish
- `npm run seed` — bazani boshlang‘ich ma’lumotlar bilan to‘ldirish

### 1. Backendni alohida sozlash va ishga tushirish

```bash
cd backend
npm install
```

`backend/.env` faylini tekshiring (yoki `.env.example` dan nusxa oling):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/my_dream_homework
JWT_SECRET=my_dream_homework_super_secret_key_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Serverni ishga tushiring (baza bo‘sh bo‘lsa, boshlang‘ich ma’lumotlar avtomatik yuklanadi):
```bash
npm start
```
Yoki qo‘lda qayta seed qilish uchun:
```bash
npm run seed -- --reset
```

### 2. Frontendni sozlash va ishga tushirish

Yangi terminal oching:
```bash
cd frontend
npm install
npm run dev
```

Brauzerda oching: **http://localhost:5173**

---

## Sinov uchun tayyor hisoblar

| Rol | Email | Parol |
| :--- | :--- | :--- |
| **Direktor** | `direktor@mydream.uz` | `password123` |
| **O‘qituvchi** | `oqituvchi@mydream.uz` | `password123` |
| **O‘quvchi** | `oquvchi@mydream.uz` | `password123` |

*(Kirish sahifasida ushbu hisoblarni bir bosishda to‘ldirish tugmalari ham mavjud.)*
