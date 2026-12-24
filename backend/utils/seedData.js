const fs = require('fs');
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

  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const sampleHwFile = 'sample-matematika-topshiriq.txt';
  fs.writeFileSync(
    path.join(uploadsDir, sampleHwFile),
    'MY DREAM HOMEWORK — Matematika 10-A sinf uy vazifasi\n\n1. x^2 - 5x + 6 = 0 tenglamani yeching.\n2. y = 2x^2 - 4x + 1 parabolaning uchini toping.\n3. Kvadrat funksiyaning o‘sish va kamayish oraliqlarini aniqlang.\n',
    'utf-8'
  );
  const sampleSubFile = 'sample-sardorbek-yechim.txt';
  fs.writeFileSync(
    path.join(uploadsDir, sampleSubFile),
    'Sardorbek Alimov — Yechimlar\n\n1) x1 = 2, x2 = 3\n2) Parabola uchi: (1; -1)\n3) (-cheksizlik; 1] da kamayadi, [1; +cheksizlik) da o‘sadi.\n',
    'utf-8'
  );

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

  const now = new Date();
  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const in5Days = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

  const hw1 = await Homework.create({
    title: 'Kvadrat tenglamalar va parabola grafigi',
    description: 'Biriktirilgan fayldagi 3 ta masalani daftarga yeching va yechimni rasm yoki matn fayli ko‘rinishida yuklang.',
    classId: class10A._id,
    subjectId: subjectMap.MAT._id,
    teacherId: teacher1._id,
    deadline: in3Days,
    maxScore: 100,
    attachment: {
      filename: sampleHwFile,
      originalName: 'Matematika_10A_topshiriq.txt',
      url: `/uploads/${sampleHwFile}`,
      mimetype: 'text/plain',
      size: 245,
    },
  });

  await Homework.create({
    title: 'JavaScript funksiyalar va massivlar amaliyoti',
    description: 'Massiv elementlarini saralash va filtrlash bo‘yicha 5 ta masala yechimini PDF yoki TXT faylda topshiring.',
    classId: class10A._id,
    subjectId: subjectMap.INF._id,
    teacherId: teacher2._id,
    deadline: in5Days,
    maxScore: 100,
  });

  const hw3 = await Homework.create({
    title: 'Nyutonning ikkinchi qonuni bo‘yicha laboratoriya',
    description: 'Tajriba natijalari jadvalini to‘ldiring va xulosani yozib yuboring.',
    classId: class10A._id,
    subjectId: subjectMap.FIZ._id,
    teacherId: teacher2._id,
    deadline: twoDaysAgo,
    maxScore: 100,
  });

  await Homework.create({
    title: 'Essay: My Future Profession',
    description: 'Kamida 150 so‘zdan iborat insho yozing va fayl sifatida yuklang.',
    classId: class9A._id,
    subjectId: subjectMap.ENG._id,
    teacherId: teacher3._id,
    deadline: in5Days,
    maxScore: 100,
  });

  await Submission.create({
    homeworkId: hw1._id,
    studentId: student1._id,
    comment: 'Ustoz, barcha masalalarni yechib chiqdim va tekshirib oldim.',
    attachment: {
      filename: sampleSubFile,
      originalName: 'Sardorbek_Matematika_yechim.txt',
      url: `/uploads/${sampleSubFile}`,
      mimetype: 'text/plain',
      size: 168,
    },
    submittedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
    status: 'graded',
    score: 95,
    feedback: 'Barakalla, Sardorbek! Barcha bosqichlar to‘g‘ri va chiroyli yozilgan.',
    gradedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
    gradedBy: teacher1._id,
  });

  await Submission.create({
    homeworkId: hw1._id,
    studentId: student2._id,
    comment: 'Topshiriq bajarildi.',
    attachment: {
      filename: sampleSubFile,
      originalName: 'Madina_yechim.txt',
      url: `/uploads/${sampleSubFile}`,
      mimetype: 'text/plain',
      size: 168,
    },
    submittedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
    status: 'submitted',
  });

  await Submission.create({
    homeworkId: hw3._id,
    studentId: student1._id,
    comment: 'Laboratoriya hisoboti tayyor.',
    submittedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    status: 'graded',
    score: 88,
    feedback: 'Yaxshi bajarilgan, grafikni biroz aniqroq chizishga harakat qiling.',
    gradedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    gradedBy: teacher2._id,
  });

  const test1 = await Test.create({
    title: 'Algebra: Kvadrat funksiyalar nazorat testi',
    description: '10-A sinf uchun kvadrat tenglama va funksiyalar mavzusida tezkor test.',
    classId: class10A._id,
    subjectId: subjectMap.MAT._id,
    teacherId: teacher1._id,
    durationMinutes: 15,
    deadline: in5Days,
    isActive: true,
    questions: [
      {
        questionText: 'x² - 7x + 12 = 0 tenglamaning ildizlari yig‘indisi nechaga teng?',
        options: ['5', '7', '12', '-7'],
        correctOptionIndex: 1,
        points: 25,
      },
      {
        questionText: 'y = x² - 4x + 5 parabolaning uchi koordinatalarini toping:',
        options: ['(2; 1)', '(-2; 1)', '(4; 5)', '(1; 2)'],
        correctOptionIndex: 0,
        points: 25,
      },
      {
        questionText: 'Diskriminant D < 0 bo‘lsa, kvadrat tenglama nechta haqiqiy ildizga ega?',
        options: ['2 ta', '1 ta', 'Haqiqiy ildizi yo‘q', 'Cheksiz ko‘p'],
        correctOptionIndex: 2,
        points: 25,
      },
      {
        questionText: 'x² - 9 = 0 tenglamaning musbat ildizi nechaga teng?',
        options: ['9', '3', '1', '0'],
        correctOptionIndex: 1,
        points: 25,
      },
    ],
  });

  await Test.create({
    title: 'Informatika: Algoritmlar va dasturlash asoslari',
    description: 'Asosiy algoritmik tuzilmalar bo‘yicha bilimni tekshirish testi.',
    classId: class10A._id,
    subjectId: subjectMap.INF._id,
    teacherId: teacher2._id,
    durationMinutes: 20,
    deadline: in5Days,
    isActive: true,
    questions: [
      {
        questionText: 'Qaysi ma’lumotlar tuzilmasi LIFO (Last In, First Out) tamoyilida ishlaydi?',
        options: ['Queue (Navbat)', 'Stack (Stek)', 'Array (Massiv)', 'Hash Table'],
        correctOptionIndex: 1,
        points: 50,
      },
      {
        questionText: 'Ikkilik qidiruv (Binary Search) algoritmining vaqt murakkabligi qanday?',
        options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'],
        correctOptionIndex: 2,
        points: 50,
      },
    ],
  });

  await TestAttempt.create({
    testId: test1._id,
    studentId: student1._id,
    answers: [
      { questionIndex: 0, selectedOptionIndex: 1, isCorrect: true, earnedPoints: 25 },
      { questionIndex: 1, selectedOptionIndex: 0, isCorrect: true, earnedPoints: 25 },
      { questionIndex: 2, selectedOptionIndex: 2, isCorrect: true, earnedPoints: 25 },
      { questionIndex: 3, selectedOptionIndex: 1, isCorrect: true, earnedPoints: 25 },
    ],
    score: 100,
    maxScore: 100,
    percentage: 100,
  });

  await Announcement.insertMany([
    {
      title: 'Yangi o‘quv choragi va fan olimpiadasi haqida',
      content: 'Hurmatli o‘quvchilar va ustozlar! Kelasi hafta maktabimizda Matematika va Informatika fanlaridan ichki olimpiada bo‘lib o‘tadi. Barcha xohlovchilar o‘z fan o‘qituvchilariga murojaat qilishlari mumkin.',
      authorId: director._id,
      targetRole: 'all',
      priority: 'muhim',
    },
    {
      title: '10-A sinf uchun qo‘shimcha konsultatsiya',
      content: 'Payshanba kuni soat 14:00 da 201-xonada Matematika fanidan qo‘shimcha tayyorgarlik darsi bo‘lib o‘tadi.',
      authorId: teacher1._id,
      targetRole: 'student',
      targetClassId: class10A._id,
      priority: 'oddiy',
    },
  ]);

  await Notification.insertMany([
    {
      userId: student1._id,
      title: 'Vazifa baholandi: Kvadrat tenglamalar',
      message: 'Dilnoza Rahimova sizning ishingizga 95/100 ball qo‘ydi.',
      type: 'grade',
      link: '/student/homeworks',
      isRead: false,
    },
    {
      userId: student1._id,
      title: 'Yangi uy vazifasi: JavaScript funksiyalar',
      message: 'Jasur Toshmatov Informatika fanidan yangi vazifa joyladi.',
      type: 'homework',
      link: '/student/homeworks',
      isRead: false,
    },
    {
      userId: student1._id,
      title: 'Yangi test ochildi: Informatika',
      message: '“Algoritmlar va dasturlash asoslari” testi topshirish uchun tayyor.',
      type: 'test',
      link: '/student/tests',
      isRead: false,
    },
    {
      userId: teacher1._id,
      title: 'Yangi topshirilgan ish',
      message: 'Madina Rustamova (10-A) Matematika vazifasini topshirdi.',
      type: 'homework',
      link: '/teacher/submissions',
      isRead: false,
    },
  ]);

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
