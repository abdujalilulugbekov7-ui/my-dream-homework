const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { seedDatabase, ensureDefaultStaffAccounts } = require('./utils/seedData');
const { ensureStudentCodes } = require('./utils/codeGenerator');
const { ensureAllHomeworkTests } = require('./utils/homeworkTestSync');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const directorRoutes = require('./routes/directorRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

const corsOrigin = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((s) => s.trim())
  : true;

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'MY DREAM HOMEWORK API ishlamoqda',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/director', directorRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/notifications', notificationRoutes);

const frontendDistDir = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.get('*', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    return res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    const seedResult = await seedDatabase({ reset: false });
    if (seedResult.seeded) {
      console.log(seedResult.message);
    }
    await ensureDefaultStaffAccounts();
    await ensureStudentCodes();
    ensureAllHomeworkTests()
      .then((count) => {
        if (count > 0) console.log(`${count} ta vazifa avtomatik onlayn testga aylantirildi`);
      })
      .catch((err) => {
        console.warn('Vazifalarni testga aylantirishda ogohlantirish:', err.message);
      });
    app.listen(PORT, () => {
      console.log(`MY DREAM HOMEWORK serveri ${PORT}-portda ishga tushdi`);
    });
  } catch (error) {
    console.error('Serverni ishga tushirishda xatolik:', error.message);
    process.exit(1);
  }
};

startServer();
