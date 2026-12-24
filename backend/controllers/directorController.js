const User = require('../models/User');
const ClassModel = require('../models/Class');
const Subject = require('../models/Subject');
const Homework = require('../models/Homework');
const Submission = require('../models/Submission');
const Test = require('../models/Test');
const TestAttempt = require('../models/TestAttempt');
const Announcement = require('../models/Announcement');
const { generateUniqueStudentCode } = require('../utils/codeGenerator');

exports.getDashboard = async (req, res, next) => {
  try {
    const [
      studentCount,
      teacherCount,
      classCount,
      subjectCount,
      homeworks,
      submissions,
      tests,
      attempts,
      recentAnnouncements,
    ] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'teacher', isActive: true }),
      ClassModel.countDocuments(),
      Subject.countDocuments(),
      Homework.find().populate('classId', 'name').populate('subjectId', 'name').populate('teacherId', 'name').sort({ createdAt: -1 }),
      Submission.find(),
      Test.countDocuments(),
      TestAttempt.find(),
      Announcement.find().populate('authorId', 'name role').sort({ createdAt: -1 }).limit(5),
    ]);

    const gradedSubs = submissions.filter((s) => s.status === 'graded' && typeof s.score === 'number');
    const avgHomeworkScore = gradedSubs.length
      ? Math.round(gradedSubs.reduce((sum, s) => sum + s.score, 0) / gradedSubs.length)
      : 0;
    const avgTestScore = attempts.length
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
      : 0;
    const gradingRate = submissions.length
      ? Math.round((gradedSubs.length / submissions.length) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        stats: {
          studentCount,
          teacherCount,
          classCount,
          subjectCount,
          homeworkCount: homeworks.length,
          submissionCount: submissions.length,
          gradedCount: gradedSubs.length,
          gradingRate,
          testCount: tests,
          avgHomeworkScore,
          avgTestScore,
        },
        recentHomeworks: homeworks.slice(0, 6),
        recentAnnouncements,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const filter = { role: 'student' };
    if (req.query.classId) filter.classId = req.query.classId;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { loginCode: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const students = await User.find(filter)
      .populate('classId', 'name gradeLevel')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: students });
  } catch (error) {
    next(error);
  }
};

exports.createStudent = async (req, res, next) => {
  try {
    const { name, classId, phone, bio } = req.body;
    const loginCode = await generateUniqueStudentCode();

    const student = await User.create({
      name: name.trim(),
      loginCode,
      role: 'student',
      classId: classId || null,
      phone: phone ? phone.trim() : '',
      bio: bio ? bio.trim() : '',
      avatarColor: '#D4AF37',
    });

    const populated = await User.findById(student._id).populate('classId', 'name gradeLevel');
    res.status(201).json({
      success: true,
      message: `O‘quvchi muvaffaqiyatli qo‘shildi. Kirish kodi: ${loginCode}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const { name, classId, phone, isActive, regenerateCode } = req.body;
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'O‘quvchi topilmadi' });
    }

    if (name) student.name = name.trim();
    if (classId !== undefined) student.classId = classId || null;
    if (phone !== undefined) student.phone = phone.trim();
    if (typeof isActive === 'boolean') student.isActive = isActive;
    if (regenerateCode || !student.loginCode) {
      student.loginCode = await generateUniqueStudentCode();
    }

    await student.save();
    const populated = await User.findById(student._id).populate('classId', 'name gradeLevel');
    res.json({
      success: true,
      message: regenerateCode
        ? `O‘quvchi ma’lumotlari va yangi kod (${student.loginCode}) saqlandi`
        : 'O‘quvchi ma’lumotlari yangilandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'O‘quvchi topilmadi' });
    }
    await Promise.all([
      Submission.deleteMany({ studentId: student._id }),
      TestAttempt.deleteMany({ studentId: student._id }),
    ]);
    await student.deleteOne();
    res.json({ success: true, message: 'O‘quvchi tizimdan o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getTeachers = async (req, res, next) => {
  try {
    const filter = { role: 'teacher' };
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const teachers = await User.find(filter)
      .populate('subjects', 'name code color')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: teachers });
  } catch (error) {
    next(error);
  }
};

exports.createTeacher = async (req, res, next) => {
  try {
    const { name, email, password, subjects, phone, bio } = req.body;
    const teacher = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: password || 'password123',
      role: 'teacher',
      subjects: Array.isArray(subjects) ? subjects : [],
      phone: phone || '',
      bio: bio || '',
      avatarColor: '#1E3A8A',
    });

    const populated = await User.findById(teacher._id).populate('subjects', 'name code color');
    res.status(201).json({
      success: true,
      message: 'O‘qituvchi muvaffaqiyatli qo‘shildi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTeacher = async (req, res, next) => {
  try {
    const { name, email, password, subjects, phone, isActive } = req.body;
    const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' }).select('+password');
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'O‘qituvchi topilmadi' });
    }

    if (name) teacher.name = name;
    if (email) teacher.email = email.toLowerCase().trim();
    if (Array.isArray(subjects)) teacher.subjects = subjects;
    if (phone !== undefined) teacher.phone = phone;
    if (typeof isActive === 'boolean') teacher.isActive = isActive;
    if (password && password.length >= 6) teacher.password = password;

    await teacher.save();
    const populated = await User.findById(teacher._id).populate('subjects', 'name code color');
    res.json({
      success: true,
      message: 'O‘qituvchi ma’lumotlari yangilandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'O‘qituvchi topilmadi' });
    }
    await teacher.deleteOne();
    res.json({ success: true, message: 'O‘qituvchi o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getClasses = async (req, res, next) => {
  try {
    const [classes, studentCounts] = await Promise.all([
      ClassModel.find()
        .populate('homeroomTeacher', 'name email phone')
        .populate('schedule.subjectId', 'name code color')
        .populate('schedule.teacherId', 'name')
        .sort({ gradeLevel: 1, name: 1 }),
      User.aggregate([
        { $match: { role: 'student', classId: { $ne: null } } },
        { $group: { _id: '$classId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(studentCounts.map((c) => [String(c._id), c.count]));
    const data = classes.map((cls) => ({
      ...cls.toObject(),
      studentCount: countMap.get(String(cls._id)) || 0,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.createClass = async (req, res, next) => {
  try {
    const { name, gradeLevel, academicYear, homeroomTeacher } = req.body;
    const cls = await ClassModel.create({
      name,
      gradeLevel: Number(gradeLevel),
      academicYear: academicYear || '2026-2027',
      homeroomTeacher: homeroomTeacher || null,
      schedule: [],
    });

    const populated = await ClassModel.findById(cls._id).populate('homeroomTeacher', 'name email');
    res.status(201).json({
      success: true,
      message: 'Yangi sinf yaratildi',
      data: { ...populated.toObject(), studentCount: 0 },
    });
  } catch (error) {
    next(error);
  }
};

exports.updateClass = async (req, res, next) => {
  try {
    const { name, gradeLevel, academicYear, homeroomTeacher } = req.body;
    const cls = await ClassModel.findById(req.params.id);
    if (!cls) {
      return res.status(404).json({ success: false, message: 'Sinf topilmadi' });
    }

    if (name) cls.name = name;
    if (gradeLevel) cls.gradeLevel = Number(gradeLevel);
    if (academicYear) cls.academicYear = academicYear;
    if (homeroomTeacher !== undefined) cls.homeroomTeacher = homeroomTeacher || null;

    await cls.save();
    const populated = await ClassModel.findById(cls._id)
      .populate('homeroomTeacher', 'name email')
      .populate('schedule.subjectId', 'name code color')
      .populate('schedule.teacherId', 'name');
    res.json({
      success: true,
      message: 'Sinf ma’lumotlari yangilandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateClassSchedule = async (req, res, next) => {
  try {
    const { schedule } = req.body;
    const cls = await ClassModel.findById(req.params.id);
    if (!cls) {
      return res.status(404).json({ success: false, message: 'Sinf topilmadi' });
    }

    cls.schedule = Array.isArray(schedule) ? schedule : [];
    await cls.save();

    const populated = await ClassModel.findById(cls._id)
      .populate('homeroomTeacher', 'name email')
      .populate('schedule.subjectId', 'name code color')
      .populate('schedule.teacherId', 'name');

    res.json({
      success: true,
      message: 'Dars jadvali saqlandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteClass = async (req, res, next) => {
  try {
    const cls = await ClassModel.findById(req.params.id);
    if (!cls) {
      return res.status(404).json({ success: false, message: 'Sinf topilmadi' });
    }
    await User.updateMany({ classId: cls._id }, { $set: { classId: null } });
    await cls.deleteOne();
    res.json({ success: true, message: 'Sinf o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    res.json({ success: true, data: subjects });
  } catch (error) {
    next(error);
  }
};

exports.createSubject = async (req, res, next) => {
  try {
    const { name, code, color, description } = req.body;
    const subject = await Subject.create({
      name,
      code: code.toUpperCase().trim(),
      color: color || '#D4AF37',
      description: description || '',
    });
    res.status(201).json({
      success: true,
      message: 'Fan muvaffaqiyatli qo‘shildi',
      data: subject,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSubject = async (req, res, next) => {
  try {
    const { name, code, color, description } = req.body;
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Fan topilmadi' });
    }
    if (name) subject.name = name;
    if (code) subject.code = code.toUpperCase().trim();
    if (color) subject.color = color;
    if (description !== undefined) subject.description = description;
    await subject.save();
    res.json({ success: true, message: 'Fan yangilandi', data: subject });
  } catch (error) {
    next(error);
  }
};

exports.deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Fan topilmadi' });
    }
    await subject.deleteOne();
    res.json({ success: true, message: 'Fan o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getHomeworksControl = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.classId) filter.classId = req.query.classId;
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;
    if (req.query.teacherId) filter.teacherId = req.query.teacherId;

    const [homeworks, submissions, attempts, studentCounts] = await Promise.all([
      Homework.find(filter)
        .populate('classId', 'name')
        .populate('subjectId', 'name code color')
        .populate('teacherId', 'name email')
        .populate('testId', 'title isActive questions')
        .sort({ createdAt: -1 }),
      Submission.find(),
      TestAttempt.find().select('testId percentage'),
      User.aggregate([
        { $match: { role: 'student', isActive: true, classId: { $ne: null } } },
        { $group: { _id: '$classId', count: { $sum: 1 } } },
      ]),
    ]);

    const classCountMap = new Map(studentCounts.map((c) => [String(c._id), c.count]));
    const subMap = new Map();
    submissions.forEach((s) => {
      const k = String(s.homeworkId);
      if (!subMap.has(k)) subMap.set(k, { total: 0, graded: 0, scores: [] });
      const entry = subMap.get(k);
      entry.total += 1;
      if (s.status === 'graded') {
        entry.graded += 1;
        if (typeof s.score === 'number') entry.scores.push(s.score);
      }
    });

    const attemptMap = new Map();
    attempts.forEach((a) => {
      const k = String(a.testId);
      if (!attemptMap.has(k)) attemptMap.set(k, { total: 0, scores: [] });
      const entry = attemptMap.get(k);
      entry.total += 1;
      if (typeof a.percentage === 'number') entry.scores.push(a.percentage);
    });

    const data = homeworks.map((hw) => {
      const hwObj = hw.toObject();
      const tId = hwObj.testId?._id || hwObj.testId || null;
      const totalStudents = classCountMap.get(String(hw.classId?._id || hw.classId)) || 0;

      if (tId) {
        const a = attemptMap.get(String(tId)) || { total: 0, scores: [] };
        const avgScore = a.scores.length ? Math.round(a.scores.reduce((x, y) => x + y, 0) / a.scores.length) : null;
        if (hwObj.testId && typeof hwObj.testId === 'object') {
          hwObj.testId = {
            _id: hwObj.testId._id,
            title: hwObj.testId.title,
            isActive: hwObj.testId.isActive,
            questionCount: hwObj.testId.questions?.length || 0,
          };
        }
        return {
          ...hwObj,
          totalStudents,
          submissionCount: a.total,
          gradedCount: a.total,
          avgScore,
          completionRate: totalStudents > 0 ? Math.min(100, Math.round((a.total / totalStudents) * 100)) : 0,
        };
      }

      const s = subMap.get(String(hw._id)) || { total: 0, graded: 0, scores: [] };
      const avgScore = s.scores.length ? Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length) : null;
      return {
        ...hwObj,
        totalStudents,
        submissionCount: s.total,
        gradedCount: s.graded,
        avgScore,
        completionRate: totalStudents > 0 ? Math.min(100, Math.round((s.total / totalStudents) * 100)) : 0,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getReports = async (req, res, next) => {
  try {
    const [classes, teachers, subjects, students, homeworks, submissions, tests, attempts] = await Promise.all([
      ClassModel.find().populate('homeroomTeacher', 'name').sort({ gradeLevel: 1, name: 1 }),
      User.find({ role: 'teacher' }).populate('subjects', 'name'),
      Subject.find().sort({ name: 1 }),
      User.find({ role: 'student', isActive: true }),
      Homework.find(),
      Submission.find().populate('homeworkId', 'classId subjectId teacherId maxScore'),
      Test.find(),
      TestAttempt.find().populate('testId', 'classId subjectId teacherId'),
    ]);

    const classReport = classes.map((cls) => {
      const clsStudents = students.filter((s) => String(s.classId) === String(cls._id));
      const clsHomeworks = homeworks.filter((h) => String(h.classId) === String(cls._id));
      const clsSubs = submissions.filter((s) => String(s.homeworkId?.classId) === String(cls._id));
      const clsGraded = clsSubs.filter((s) => s.status === 'graded' && typeof s.score === 'number');
      const clsAttempts = attempts.filter((a) => String(a.testId?.classId) === String(cls._id));

      const scores = [
        ...clsGraded.map((s) => s.score),
        ...clsAttempts.map((a) => a.percentage),
      ];
      const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

      const linkedTestIds = new Set(clsHomeworks.map((h) => (h.testId ? String(h.testId) : '')).filter(Boolean));
      const linkedTestAttempts = clsAttempts.filter((a) => linkedTestIds.has(String(a.testId?._id || a.testId)));
      const totalDone = clsSubs.length + linkedTestAttempts.length;

      const expectedSubmissions = clsStudents.length * clsHomeworks.length;
      const completionRate = expectedSubmissions > 0
        ? Math.min(100, Math.round((totalDone / expectedSubmissions) * 100))
        : 0;

      return {
        _id: cls._id,
        name: cls.name,
        homeroomTeacher: cls.homeroomTeacher?.name || 'Tayinlanmagan',
        studentCount: clsStudents.length,
        homeworkCount: clsHomeworks.length,
        submissionCount: clsSubs.length,
        gradedCount: clsGraded.length,
        completionRate,
        avgScore,
      };
    });

    const teacherReport = teachers.map((t) => {
      const tHomeworks = homeworks.filter((h) => String(h.teacherId) === String(t._id));
      const tTests = tests.filter((ts) => String(ts.teacherId) === String(t._id));
      const tSubs = submissions.filter((s) => String(s.homeworkId?.teacherId) === String(t._id));
      const tGraded = tSubs.filter((s) => s.status === 'graded');
      return {
        _id: t._id,
        name: t.name,
        email: t.email,
        subjects: (t.subjects || []).map((s) => s.name).join(', ') || '—',
        homeworkCount: tHomeworks.length,
        testCount: tTests.length,
        totalSubmissions: tSubs.length,
        gradedSubmissions: tGraded.length,
        gradingRate: tSubs.length ? Math.round((tGraded.length / tSubs.length) * 100) : 0,
      };
    });

    const subjectReport = subjects.map((subj) => {
      const sHws = homeworks.filter((h) => String(h.subjectId) === String(subj._id));
      const sSubs = submissions.filter((s) => String(s.homeworkId?.subjectId) === String(subj._id) && s.status === 'graded' && typeof s.score === 'number');
      const sAttempts = attempts.filter((a) => String(a.testId?.subjectId) === String(subj._id));
      const allScores = [...sSubs.map((s) => s.score), ...sAttempts.map((a) => a.percentage)];
      return {
        _id: subj._id,
        name: subj.name,
        code: subj.code,
        color: subj.color,
        homeworkCount: sHws.length,
        gradedCount: sSubs.length,
        testAttemptCount: sAttempts.length,
        avgScore: allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0,
      };
    });

    res.json({
      success: true,
      data: {
        classReport,
        teacherReport,
        subjectReport,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getStatistics = async (req, res, next) => {
  try {
    const [subjects, classes, students, homeworks, submissions, attempts] = await Promise.all([
      Subject.find().sort({ name: 1 }),
      ClassModel.find().sort({ gradeLevel: 1, name: 1 }),
      User.find({ role: 'student', isActive: true }),
      Homework.find(),
      Submission.find().populate('homeworkId', 'subjectId classId'),
      TestAttempt.find().populate('testId', 'subjectId classId'),
    ]);

    const subjectPerformance = subjects.map((subj) => {
      const sScores = submissions
        .filter((s) => String(s.homeworkId?.subjectId) === String(subj._id) && s.status === 'graded' && typeof s.score === 'number')
        .map((s) => s.score);
      const tScores = attempts
        .filter((a) => String(a.testId?.subjectId) === String(subj._id))
        .map((a) => a.percentage);
      const combined = [...sScores, ...tScores];
      return {
        name: subj.name,
        code: subj.code,
        color: subj.color,
        average: combined.length ? Math.round(combined.reduce((a, b) => a + b, 0) / combined.length) : 0,
        count: combined.length,
      };
    });

    const allScores = [
      ...submissions.filter((s) => s.status === 'graded' && typeof s.score === 'number').map((s) => s.score),
      ...attempts.map((a) => a.percentage),
    ];

    const distribution = [
      { label: 'A’lo (86-100)', count: allScores.filter((v) => v >= 86).length, color: '#16A34A' },
      { label: 'Yaxshi (71-85)', count: allScores.filter((v) => v >= 71 && v < 86).length, color: '#D4AF37' },
      { label: 'Qoniqarli (56-70)', count: allScores.filter((v) => v >= 56 && v < 71).length, color: '#EA580C' },
      { label: 'Past (0-55)', count: allScores.filter((v) => v < 56).length, color: '#DC2626' },
    ];

    const classEngagement = classes.map((cls) => {
      const stCount = students.filter((s) => String(s.classId) === String(cls._id)).length;
      const hwCount = homeworks.filter((h) => String(h.classId) === String(cls._id)).length;
      const subCount = submissions.filter((s) => String(s.homeworkId?.classId) === String(cls._id)).length;
      const expected = stCount * hwCount;
      const rate = expected > 0 ? Math.min(100, Math.round((subCount / expected) * 100)) : 0;
      return {
        name: cls.name,
        students: stCount,
        homeworks: hwCount,
        submissions: subCount,
        rate,
      };
    });

    res.json({
      success: true,
      data: {
        subjectPerformance,
        distribution,
        classEngagement,
        totals: {
          totalEvaluations: allScores.length,
          overallAverage: allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0,
          totalSubmissions: submissions.length,
          pendingGrading: submissions.filter((s) => s.status === 'submitted').length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
