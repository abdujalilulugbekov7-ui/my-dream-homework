const path = require('node:path');
const fs = require('node:fs');
const Homework = require('../models/Homework');
const Submission = require('../models/Submission');
const ClassModel = require('../models/Class');
const Test = require('../models/Test');
const TestAttempt = require('../models/TestAttempt');
const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const {
  parseQuestionsFromHomeworkSources,
  createLinkedTestForHomework,
} = require('../utils/homeworkTestSync');

const UZ_DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

exports.getDashboard = async (req, res, next) => {
  try {
    const classId = req.user.classId?._id || req.user.classId;
    const studentId = req.user._id;

    const [homeworks, submissions, tests, attempts, classDoc, notifications, announcements] = await Promise.all([
      classId
        ? Homework.find({ classId })
            .populate('subjectId', 'name code color')
            .populate('teacherId', 'name')
            .sort({ deadline: 1 })
        : [],
      Submission.find({ studentId }).populate({
        path: 'homeworkId',
        populate: { path: 'subjectId', select: 'name code color' },
      }),
      classId
        ? Test.find({ classId, isActive: true })
            .populate('subjectId', 'name code color')
            .sort({ deadline: 1 })
        : [],
      TestAttempt.find({ studentId }).populate({
        path: 'testId',
        populate: { path: 'subjectId', select: 'name code color' },
      }),
      classId
        ? ClassModel.findById(classId)
            .populate('schedule.subjectId', 'name code color')
            .populate('schedule.teacherId', 'name')
        : null,
      Notification.find({ userId: studentId }).sort({ createdAt: -1 }).limit(5),
      Announcement.find({
        $or: [
          { targetRole: 'all' },
          { targetRole: 'student', targetClassId: null },
          ...(classId ? [{ targetRole: 'student', targetClassId: classId }] : []),
        ],
      })
        .populate('authorId', 'name role')
        .sort({ createdAt: -1 })
        .limit(4),
    ]);

    const subMap = new Map(submissions.map((s) => [String(s.homeworkId?._id || s.homeworkId), s]));
    const attemptMap = new Map(attempts.map((a) => [String(a.testId?._id || a.testId), a]));

    const now = new Date();
    let pendingCount = 0;
    let submittedCount = 0;
    let gradedCount = 0;
    const upcomingHomeworks = [];

    homeworks.forEach((hw) => {
      const sub = subMap.get(String(hw._id));
      const linkedTestId = hw.testId ? String(hw.testId) : '';
      const testDone = linkedTestId ? attemptMap.has(linkedTestId) : false;

      if (testDone || sub?.status === 'graded') {
        gradedCount += 1;
      } else if (sub) {
        submittedCount += 1;
      } else {
        pendingCount += 1;
        if (new Date(hw.deadline) >= now || upcomingHomeworks.length < 5) {
          upcomingHomeworks.push({
            ...hw.toObject(),
            status: new Date(hw.deadline) < now ? 'overdue' : 'pending',
          });
        }
      }
    });

    const gradedScores = submissions.filter((s) => s.status === 'graded' && typeof s.score === 'number');
    const testPercentages = attempts.map((a) => a.percentage);
    const allScores = [...gradedScores.map((s) => s.score), ...testPercentages];
    const avgScore = allScores.length
      ? Math.round(allScores.reduce((acc, v) => acc + v, 0) / allScores.length)
      : 0;

    const todayName = UZ_DAYS[now.getDay()];
    const todayLessons = (classDoc?.schedule || [])
      .filter((slot) => slot.day === todayName)
      .sort((a, b) => a.lessonNumber - b.lessonNumber);

    const pendingTestsList = tests.filter((t) => !attemptMap.has(String(t._id)));
    const pendingTests = pendingTestsList.length;

    res.json({
      success: true,
      data: {
        stats: {
          totalHomeworks: homeworks.length,
          pendingHomeworks: pendingCount,
          submittedHomeworks: submittedCount,
          gradedHomeworks: gradedCount,
          totalTests: tests.length,
          pendingTests,
          completedTests: attempts.length,
          avgScore,
        },
        upcomingHomeworks: upcomingHomeworks.slice(0, 5),
        upcomingTests: pendingTestsList.slice(0, 5).map((t) => ({
          _id: t._id,
          title: t.title,
          subjectId: t.subjectId,
          durationMinutes: t.durationMinutes,
          deadline: t.deadline,
          questionCount: t.questions?.length || 0,
        })),
        recentGrades: gradedScores.slice(-4).reverse(),
        todayDay: todayName,
        todayLessons,
        notifications,
        announcements,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getHomeworks = async (req, res, next) => {
  try {
    const classId = req.user.classId?._id || req.user.classId;
    if (!classId) {
      return res.json({ success: true, data: [] });
    }

    const filter = { classId };
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;

    const [homeworks, submissions, attempts] = await Promise.all([
      Homework.find(filter)
        .populate('subjectId', 'name code color')
        .populate('teacherId', 'name email')
        .populate('classId', 'name')
        .populate('testId', 'title durationMinutes isActive questions')
        .sort({ createdAt: -1 }),
      Submission.find({ studentId: req.user._id }),
      TestAttempt.find({ studentId: req.user._id }),
    ]);

    const subMap = new Map(submissions.map((s) => [String(s.homeworkId), s]));
    const attemptMap = new Map(attempts.map((a) => [String(a.testId), a]));
    const now = new Date();

    const enriched = homeworks.map((hw) => {
      const sub = subMap.get(String(hw._id)) || null;
      const linkedTestId = hw.testId?._id || hw.testId || null;
      const testAttempt = linkedTestId ? attemptMap.get(String(linkedTestId)) || null : null;
      let status = 'pending';
      if (sub) {
        status = sub.status;
      } else if (testAttempt) {
        status = 'graded';
      } else if (new Date(hw.deadline) < now) {
        status = 'overdue';
      }
      const hwObj = hw.toObject();
      if (hwObj.testId && typeof hwObj.testId === 'object') {
        hwObj.testId = {
          _id: hwObj.testId._id,
          title: hwObj.testId.title,
          durationMinutes: hwObj.testId.durationMinutes,
          isActive: hwObj.testId.isActive,
          questionCount: hwObj.testId.questions?.length || 0,
        };
      }
      return {
        ...hwObj,
        submission: sub,
        testAttempt,
        computedStatus: status,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

exports.submitHomework = async (req, res, next) => {
  try {
    const { homeworkId } = req.params;
    const { comment } = req.body;

    const homework = await Homework.findById(homeworkId).populate('subjectId', 'name');
    if (!homework) {
      return res.status(404).json({ success: false, message: 'Uy vazifasi topilmadi' });
    }

    const userClassId = String(req.user.classId?._id || req.user.classId);
    if (String(homework.classId) !== userClassId) {
      return res.status(403).json({ success: false, message: 'Bu vazifa sizning sinfingizga tegishli emas' });
    }

    if (!req.file && (!comment || !comment.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Iltimos, fayl yuklang yoki javob matnini kiriting',
      });
    }

    const existing = await Submission.findOne({ homeworkId, studentId: req.user._id });
    if (existing && existing.status === 'graded') {
      return res.status(400).json({
        success: false,
        message: 'Bu vazifa allaqachon baholangan, qayta topshirish mumkin emas',
      });
    }

    const attachment = req.file
      ? {
          filename: req.file.filename,
          originalName: req.file.originalname,
          url: `/uploads/${req.file.filename}`,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
      : existing?.attachment || null;

    const submission = await Submission.findOneAndUpdate(
      { homeworkId, studentId: req.user._id },
      {
        homeworkId,
        studentId: req.user._id,
        comment: comment ? comment.trim() : existing?.comment || '',
        attachment,
        submittedAt: new Date(),
        status: 'submitted',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Notification.create({
      userId: homework.teacherId,
      title: 'Yangi vazifa topshirildi',
      message: `${req.user.name} "${homework.title}" (${homework.subjectId?.name || 'Fan'}) vazifasini topshirdi.`,
      type: 'homework',
      link: '/teacher/submissions',
    });

    res.status(201).json({
      success: true,
      message: 'Uy vazifasi muvaffaqiyatli topshirildi',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

exports.openHomeworkAsTest = async (req, res, next) => {
  try {
    const { homeworkId } = req.params;
    const homework = await Homework.findById(homeworkId);
    if (!homework) {
      return res.status(404).json({ success: false, message: 'Uy vazifasi topilmadi' });
    }

    const userClassId = String(req.user.classId?._id || req.user.classId);
    if (String(homework.classId) !== userClassId) {
      return res.status(403).json({ success: false, message: 'Bu vazifa sizning sinfingizga tegishli emas' });
    }

    if (homework.testId) {
      return res.json({ success: true, isTest: true, testId: homework.testId });
    }

    const filePath = homework.attachment?.filename
      ? path.join(__dirname, '..', 'uploads', path.basename(homework.attachment.filename))
      : '';

    const { questions } = await parseQuestionsFromHomeworkSources({
      filePath,
      originalName: homework.attachment?.originalName || homework.attachment?.filename || '',
      mimetype: homework.attachment?.mimetype || '',
      fileUrl: homework.sourceUrl || '',
      description: homework.description || '',
    });

    if (!questions.length) {
      return res.json({ success: true, isTest: false, testId: null });
    }

    const createdTest = await createLinkedTestForHomework({
      title: homework.title,
      description: homework.description,
      classId: homework.classId,
      subjectId: homework.subjectId,
      teacherId: homework.teacherId,
      durationMinutes: 20,
      deadline: homework.deadline,
      questions,
    });

    homework.testId = createdTest._id;
    await homework.save();

    res.json({ success: true, isTest: true, testId: createdTest._id });
  } catch (error) {
    next(error);
  }
};

exports.getSchedule = async (req, res, next) => {
  try {
    const classId = req.user.classId?._id || req.user.classId;
    if (!classId) {
      return res.json({ success: true, data: { className: '', schedule: [] } });
    }

    const classDoc = await ClassModel.findById(classId)
      .populate('homeroomTeacher', 'name phone')
      .populate('schedule.subjectId', 'name code color')
      .populate('schedule.teacherId', 'name');

    if (!classDoc) {
      return res.status(404).json({ success: false, message: 'Sinf topilmadi' });
    }

    res.json({
      success: true,
      data: {
        className: classDoc.name,
        academicYear: classDoc.academicYear,
        homeroomTeacher: classDoc.homeroomTeacher,
        schedule: classDoc.schedule,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getTests = async (req, res, next) => {
  try {
    const classId = req.user.classId?._id || req.user.classId;
    if (!classId) {
      return res.json({ success: true, data: [] });
    }

    const [tests, attempts] = await Promise.all([
      Test.find({ classId, isActive: true })
        .populate('subjectId', 'name code color')
        .populate('teacherId', 'name')
        .sort({ createdAt: -1 }),
      TestAttempt.find({ studentId: req.user._id }),
    ]);

    const attemptMap = new Map(attempts.map((a) => [String(a.testId), a]));

    const sanitizedTests = tests.map((t) => {
      const attempt = attemptMap.get(String(t._id)) || null;
      const totalPoints = t.questions.reduce((sum, q) => sum + (q.points || 10), 0);
      return {
        _id: t._id,
        title: t.title,
        description: t.description,
        subjectId: t.subjectId,
        teacherId: t.teacherId,
        durationMinutes: t.durationMinutes,
        deadline: t.deadline,
        totalPoints,
        questionCount: t.questions.length,
        questions: t.questions.map((q) => ({
          _id: q._id,
          questionText: q.questionText,
          questionType: q.questionType || (q.options?.length >= 2 ? 'choice' : 'text'),
          options: q.options || [],
          points: q.points,
          ...(attempt
            ? { correctOptionIndex: q.correctOptionIndex, correctText: q.correctText || '' }
            : {}),
        })),
        attempt,
      };
    });

    res.json({ success: true, data: sanitizedTests });
  } catch (error) {
    next(error);
  }
};

exports.submitTest = async (req, res, next) => {
  try {
    const { testId } = req.params;
    const { answers } = req.body;

    const test = await Test.findById(testId).populate('subjectId', 'name');
    if (!test || !test.isActive) {
      return res.status(404).json({ success: false, message: 'Test topilmadi yoki faol emas' });
    }

    const userClassId = String(req.user.classId?._id || req.user.classId);
    if (String(test.classId) !== userClassId) {
      return res.status(403).json({ success: false, message: 'Bu test sizning sinfingiz uchun emas' });
    }

    const existingAttempt = await TestAttempt.findOne({ testId, studentId: req.user._id });
    if (existingAttempt) {
      return res.status(400).json({ success: false, message: 'Siz ushbu testni allaqachon topshirgansiz' });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Javoblar ro‘yxati yuborilishi shart' });
    }

    const normalizeTextAnswer = (val) =>
      String(val ?? '')
        .trim()
        .toLowerCase()
        .replace(/[\s$%,]+/g, '');

    let score = 0;
    let maxScore = 0;
    const gradedAnswers = test.questions.map((q, idx) => {
      const points = q.points || 10;
      maxScore += points;
      const qType = q.questionType || (q.options?.length >= 2 ? 'choice' : 'text');
      const rawAns = answers[idx];

      if (qType === 'text') {
        const textAns = typeof rawAns === 'string' ? rawAns.trim() : '';
        let isCorrect = false;
        if (q.correctText) {
          isCorrect = normalizeTextAnswer(textAns) === normalizeTextAnswer(q.correctText);
        } else {
          isCorrect = textAns.length > 0;
        }
        const earnedPoints = isCorrect ? points : 0;
        score += earnedPoints;
        return {
          questionIndex: idx,
          selectedOptionIndex: -1,
          textAnswer: textAns,
          isCorrect,
          earnedPoints,
        };
      }

      const selected = typeof rawAns === 'number' ? rawAns : -1;
      const isCorrect = selected === q.correctOptionIndex;
      const earnedPoints = isCorrect ? points : 0;
      score += earnedPoints;
      return {
        questionIndex: idx,
        selectedOptionIndex: selected,
        textAnswer: '',
        isCorrect,
        earnedPoints,
      };
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

    const attempt = await TestAttempt.create({
      testId,
      studentId: req.user._id,
      answers: gradedAnswers,
      score,
      maxScore,
      percentage,
    });

    await Notification.create({
      userId: req.user._id,
      title: `Test natijasi: ${test.title}`,
      message: `Siz ${maxScore} balldan ${score} ball (${percentage}%) to‘pladingiz.`,
      type: 'grade',
      link: '/student/results',
    });

    res.status(201).json({
      success: true,
      message: 'Test muvaffaqiyatli yakunlandi',
      data: attempt,
    });
  } catch (error) {
    next(error);
  }
};

exports.getResults = async (req, res, next) => {
  try {
    const [submissions, attempts] = await Promise.all([
      Submission.find({ studentId: req.user._id })
        .populate({
          path: 'homeworkId',
          populate: [
            { path: 'subjectId', select: 'name code color' },
            { path: 'teacherId', select: 'name' },
          ],
        })
        .sort({ submittedAt: -1 }),
      TestAttempt.find({ studentId: req.user._id })
        .populate({
          path: 'testId',
          populate: [
            { path: 'subjectId', select: 'name code color' },
            { path: 'teacherId', select: 'name' },
          ],
        })
        .sort({ submittedAt: -1 }),
    ]);

    const subjectStatsMap = new Map();
    const recordSubjectScore = (subject, pct) => {
      if (!subject) return;
      const key = String(subject._id);
      if (!subjectStatsMap.has(key)) {
        subjectStatsMap.set(key, {
          subject,
          scores: [],
        });
      }
      subjectStatsMap.get(key).scores.push(pct);
    };

    const pureHomeworkResults = submissions.filter((sub) => !sub.homeworkId?.testId);

    pureHomeworkResults.forEach((sub) => {
      if (sub.status === 'graded' && typeof sub.score === 'number' && sub.homeworkId) {
        const max = sub.homeworkId.maxScore || 100;
        const pct = Math.round((sub.score / max) * 100);
        recordSubjectScore(sub.homeworkId.subjectId, pct);
      }
    });

    attempts.forEach((att) => {
      if (att.testId) {
        recordSubjectScore(att.testId.subjectId, att.percentage);
      }
    });

    const subjectBreakdown = Array.from(subjectStatsMap.values()).map((entry) => ({
      subject: entry.subject,
      count: entry.scores.length,
      average: Math.round(entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length),
    }));

    const overallAverage = subjectBreakdown.length
      ? Math.round(subjectBreakdown.reduce((a, b) => a + b.average, 0) / subjectBreakdown.length)
      : 0;

    res.json({
      success: true,
      data: {
        homeworkResults: pureHomeworkResults,
        testResults: attempts,
        subjectBreakdown,
        overallAverage,
      },
    });
  } catch (error) {
    next(error);
  }
};
