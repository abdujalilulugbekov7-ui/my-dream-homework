const path = require('path');
const User = require('../models/User');
const Subject = require('../models/Subject');
const ClassModel = require('../models/Class');
const Homework = require('../models/Homework');
const Submission = require('../models/Submission');
const Test = require('../models/Test');
const TestAttempt = require('../models/TestAttempt');
const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');

const seedDatabase = async ({ reset = false } = {}) => {
  if (!reset) {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return { seeded: false, message: 'Ma’lumotlar bazasida ma’lumotlar allaqachon mavjud' };
    }
  } else {
    await Promise.all([
      Notification.deleteMany({}),
      Announcement.deleteMany({}),
      TestAttempt.deleteMany({}),
      Test.deleteMany({}),
      Submission.deleteMany({}),
      Homework.deleteMany({}),
      ClassModel.deleteMany({}),
      Subject.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const subjects = await Subject.insertMany([
    { name: 'Matematika', code: 'MAT', color: '#D4AF37', description: 'Algebra, geometriya va matematik analiz asoslari' },
    { name: 'Fizika', code: 'FIZ', color: '#B91C1C', description: 'Mexanika, elektr va optika qonunlari' },
    { name: 'Informatika', code: 'INF', color: '#1E3A8A', description: 'Algoritmlash, dasturlash va raqamli texnologiyalar' },
    { name: 'Ingliz tili', code: 'ENG', color: '#0F766E', description: 'Grammatika, o‘qish, yozish va muloqot ko‘nikmalari' },
    { name: 'Ona tili va adabiyot', code: 'ONA', color: '#9333EA', description: 'Nutq madaniyati, imlo va mumtoz adabiyot' },
    { name: 'Tarix', code: 'TAR', color: '#B45309', description: 'O‘zbekiston va jahon tarixi' },
  ]);

  const subjectMap = {};
  subjects.forEach((s) => {
    subjectMap[s.code] = s;
  });

  const director = await User.create({
    name: 'Azizbek Karimov',
    email: 'direktor@mydream.uz',
    password: 'password123',
    role: 'director',
    phone: '+998 90 100 01 01',
    bio: 'Maktab direktori. Ta’lim sifati va raqamli boshqaruv mas’uli.',
    avatarColor: '#B91C1C',
  });

  const teacher1 = await User.create({
    name: 'Dilnoza Rahimova',
    email: 'oqituvchi@mydream.uz',
    password: 'password123',
    role: 'teacher',
    subjects: [subjectMap.MAT._id],
    phone: '+998 90 200 02 02',
    bio: 'Oliy toifali matematika o‘qituvchisi, 12 yillik tajriba.',
    avatarColor: '#D4AF37',
  });

  const teacher2 = await User.create({
    name: 'Jasur Toshmatov',
    email: 'jasur@mydream.uz',
    password: 'password123',
    role: 'teacher',
    subjects: [subjectMap.INF._id, subjectMap.FIZ._id],
    phone: '+998 90 300 03 03',
    bio: 'Informatika va fizika fani o‘qituvchisi, olimpiada murabbiyi.',
    avatarColor: '#1E3A8A',
  });

  const teacher3 = await User.create({
    name: 'Malika Yusupova',
    email: 'malika@mydream.uz',
    password: 'password123',
    role: 'teacher',
    subjects: [subjectMap.ENG._id, subjectMap.ONA._id, subjectMap.TAR._id],
    phone: '+998 90 400 04 04',
    bio: 'Tillar va gumanitar fanlar kafedrasi mudiri.',
    avatarColor: '#0F766E',
  });

  const buildSchedule = () => [
    { day: 'Dushanba', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.MAT._id, teacherId: teacher1._id, room: '201-xona' },
    { day: 'Dushanba', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.INF._id, teacherId: teacher2._id, room: '305-kompyuter' },
    { day: 'Dushanba', lessonNumber: 3, startTime: '10:20', endTime: '11:05', subjectId: subjectMap.ENG._id, teacherId: teacher3._id, room: '108-xona' },
    { day: 'Seshanba', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.FIZ._id, teacherId: teacher2._id, room: '204-lab' },
    { day: 'Seshanba', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.ONA._id, teacherId: teacher3._id, room: '102-xona' },
    { day: 'Seshanba', lessonNumber: 3, startTime: '10:20', endTime: '11:05', subjectId: subjectMap.MAT._id, teacherId: teacher1._id, room: '201-xona' },
    { day: 'Chorshanba', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.TAR._id, teacherId: teacher3._id, room: '105-xona' },
    { day: 'Chorshanba', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.MAT._id, teacherId: teacher1._id, room: '201-xona' },
    { day: 'Chorshanba', lessonNumber: 3, startTime: '10:20', endTime: '11:05', subjectId: subjectMap.INF._id, teacherId: teacher2._id, room: '305-kompyuter' },
    { day: 'Payshanba', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.ENG._id, teacherId: teacher3._id, room: '108-xona' },
    { day: 'Payshanba', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.FIZ._id, teacherId: teacher2._id, room: '204-lab' },
    { day: 'Juma', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.ONA._id, teacherId: teacher3._id, room: '102-xona' },
    { day: 'Juma', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.MAT._id, teacherId: teacher1._id, room: '201-xona' },
    { day: 'Shanba', lessonNumber: 1, startTime: '08:30', endTime: '09:15', subjectId: subjectMap.TAR._id, teacherId: teacher3._id, room: '105-xona' },
    { day: 'Shanba', lessonNumber: 2, startTime: '09:25', endTime: '10:10', subjectId: subjectMap.INF._id, teacherId: teacher2._id, room: '305-kompyuter' },
  ];

  const class9A = await ClassModel.create({
    name: '9-A',
    gradeLevel: 9,
    academicYear: '2026-2027',
    homeroomTeacher: teacher3._id,
    schedule: buildSchedule(),
  });

  const class10A = await ClassModel.create({
    name: '10-A',
    gradeLevel: 10,
    academicYear: '2026-2027',
    homeroomTeacher: teacher1._id,
    schedule: buildSchedule(),
  });

  const class11A = await ClassModel.create({
    name: '11-A',
    gradeLevel: 11,
    academicYear: '2026-2027',
    homeroomTeacher: teacher2._id,
    schedule: buildSchedule(),
  });

  const student1 = await User.create({
    name: 'Sardorbek Alimov',
    loginCode: 'p2u5',
    role: 'student',
    classId: class10A._id,
    phone: '+998 90 500 05 01',
    bio: '10-A sinf o‘quvchisi. Matematika va dasturlashga qiziqaman.',
    avatarColor: '#D4AF37',
  });

  const student2 = await User.create({
    name: 'Madina Rustamova',
    loginCode: 'm4k8',
    role: 'student',
    classId: class10A._id,
    phone: '+998 90 500 05 02',
    bio: '10-A sinf a’lochisi.',
    avatarColor: '#B91C1C',
  });

  await User.create({
    name: 'Boburjon Qodirov',
    loginCode: 'b7r2',
    role: 'student',
    classId: class10A._id,
    phone: '+998 90 500 05 03',
    avatarColor: '#1E3A8A',
  });

  await User.create({
    name: 'Zilola Tursunova',
    loginCode: 'z9t4',
    role: 'student',
    classId: class9A._id,
    phone: '+998 90 500 05 04',
    avatarColor: '#0F766E',
  });

  await User.create({
    name: 'Umidjon Bahromov',
    loginCode: 'u3n6',
    role: 'student',
    classId: class11A._id,
    phone: '+998 90 500 05 05',
    avatarColor: '#9333EA',
  });

  return { seeded: true, message: 'Baza boshlang‘ich ma’lumotlar bilan muvaffaqiyatli to‘ldirildi' };
};

/**
 * Restores default demo teacher/director accounts if none exist in that role
 * so LoginPage demo credentials remain functional.
 */
const ensureDefaultStaffAccounts = async () => {
  const [teacherCount, directorCount] = await Promise.all([
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'director' }),
  ]);

  if (directorCount === 0) {
    await User.create({
      name: 'Azizbek Karimov',
      email: 'direktor@mydream.uz',
      password: 'password123',
      role: 'director',
      phone: '+998 90 100 01 01',
      bio: 'Maktab direktori. Ta’lim sifati va raqamli boshqaruv mas’uli.',
      avatarColor: '#B91C1C',
    });
  }

  if (teacherCount === 0) {
    const mathSubject = await Subject.findOne({ code: 'MAT' }).select('_id');
    await User.create({
      name: 'Dilnoza Rahimova',
      email: 'oqituvchi@mydream.uz',
      password: 'password123',
      role: 'teacher',
      subjects: mathSubject ? [mathSubject._id] : [],
      phone: '+998 90 200 02 02',
      bio: 'Oliy toifali matematika o‘qituvchisi, 12 yillik tajriba.',
      avatarColor: '#D4AF37',
    });
  }
};

module.exports = { seedDatabase, ensureDefaultStaffAccounts };
