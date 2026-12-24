const fs = require('node:fs');
const Homework = require('../models/Homework');
const Submission = require('../models/Submission');
const ClassModel = require('../models/Class');
const Subject = require('../models/Subject');
const User = require('../models/User');
const Test = require('../models/Test');
const TestAttempt = require('../models/TestAttempt');
const Notification = require('../models/Notification');
const Announcement = require('../models/Announcement');
const { generateUniqueStudentCode } = require('../utils/codeGenerator');
const { parseTestSource } = require('../utils/testParser');
const {
  parseQuestionsFromHomeworkSources,
  createLinkedTestForHomework,
} = require('../utils/homeworkTestSync');

exports.getDashboard = async (req, res, next) => {
  try {
    const teacherId = req.user._id;
    const [homeworks, tests, classes, announcements] = await Promise.all([
      Homework.find({ teacherId })
        .populate('classId', 'name')
        .populate('subjectId', 'name code color')
        .sort({ createdAt: -1 }),
      Test.find({ teacherId })
        .populate('classId', 'name')
        .populate('subjectId', 'name code color')
        .sort({ createdAt: -1 }),
      ClassModel.find().populate('homeroomTeacher', 'name').sort({ gradeLevel: 1, name: 1 }),
      Announcement.find({
        $or: [{ targetRole: 'all' }, { targetRole: 'teacher' }, { authorId: teacherId }],
      })
        .populate('authorId', 'name role')
        .sort({ createdAt: -1 })
        .limit(4),
    ]);

    const hwIds = homeworks.map((h) => h._id);
    const submissions = await Submission.find({ homeworkId: { $in: hwIds } })
      .populate('studentId', 'name email classId')
      .populate({
        path: 'homeworkId',
        select: 'title maxScore subjectId classId',
        populate: [
          { path: 'subjectId', select: 'name code color' },
          { path: 'classId', select: 'name' },
        ],
      })
      .sort({ submittedAt: -1 });

    const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');
    const gradedSubmissions = submissions.filter((s) => s.status === 'graded');

    const myClassIds = new Set();
    classes.forEach((c) => {
      if (String(c.homeroomTeacher?._id || c.homeroomTeacher) === String(teacherId)) {
        myClassIds.add(String(c._id));
      }
      (c.schedule || []).forEach((slot) => {
        if (String(slot.teacherId) === String(teacherId)) {
          myClassIds.add(String(c._id));
        }
      });
    });
    homeworks.forEach((h) => myClassIds.add(String(h.classId?._id || h.classId)));

    res.json({
      success: true,
      data: {
        stats: {
          totalHomeworks: homeworks.length,
          pendingToGrade: pendingSubmissions.length,
          gradedCount: gradedSubmissions.length,
          totalTests: tests.length,
          classesCount: myClassIds.size || classes.length,
        },
        recentSubmissions: pendingSubmissions.slice(0, 6),
        recentHomeworks: homeworks.slice(0, 5),
        announcements,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getClassesAndSubjects = async (req, res, next) => {
  try {
    const [classes, subjects, students] = await Promise.all([
      ClassModel.find()
        .populate('homeroomTeacher', 'name email phone')
        .populate('schedule.subjectId', 'name code color')
        .sort({ gradeLevel: 1, name: 1 }),
      Subject.find().sort({ name: 1 }),
      User.find({ role: 'student', isActive: true }).select('name loginCode classId phone avatarColor').sort({ name: 1 }),
    ]);

    const studentsByClass = new Map();
    students.forEach((st) => {
      const cid = String(st.classId);
      if (!studentsByClass.has(cid)) studentsByClass.set(cid, []);
      studentsByClass.get(cid).push(st);
    });

    const enrichedClasses = classes.map((cls) => ({
      ...cls.toObject(),
      students: studentsByClass.get(String(cls._id)) || [],
      studentCount: (studentsByClass.get(String(cls._id)) || []).length,
    }));

    res.json({
      success: true,
      data: {
        classes: enrichedClasses,
        subjects,
        mySubjects: req.user.subjects || [],
      },
    });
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

    const populated = await User.findById(student._id)
      .select('name loginCode classId phone avatarColor isActive')
      .populate('classId', 'name gradeLevel');

    res.status(201).json({
      success: true,
      message: `O‘quvchi muvaffaqiyatli qo‘shildi. Kirish kodi: ${loginCode}`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.createHomework = async (req, res, next) => {
  try {
    const {
      title,
      description,
      classId,
      subjectId,
      deadline,
      maxScore,
      fileUrl,
      convertToTest,
      durationMinutes,
      testId,
    } = req.body;

    const attachment = req.file
      ? {
          filename: req.file.filename,
          originalName: req.file.originalname,
          url: `/uploads/${req.file.filename}`,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
      : null;

    let linkedTestId = testId || null;
    const shouldAutoConvert = !linkedTestId && convertToTest !== 'false' && convertToTest !== false;

    if (shouldAutoConvert) {
      const { questions, titleSuggestion, lastError } = await parseQuestionsFromHomeworkSources({
        filePath: req.file?.path,
        originalName: req.file?.originalname,
        mimetype: req.file?.mimetype,
        fileUrl,
        description,
      });

      if (questions.length > 0) {
        const createdTest = await createLinkedTestForHomework({
          title: (title && String(title).trim()) || titleSuggestion || 'Onlayn test',
          description,
          classId,
          subjectId,
          teacherId: req.user._id,
          durationMinutes: Number(durationMinutes) || 20,
          deadline,
          questions,
        });
        linkedTestId = createdTest._id;
      } else if ((convertToTest === true || convertToTest === 'true') && lastError && (req.file || (fileUrl && String(fileUrl).trim()))) {
        res.status(400);
        throw lastError;
      }
    }

    const homework = await Homework.create({
      title,
      description,
      classId,
      subjectId,
      teacherId: req.user._id,
      deadline,
      maxScore: maxScore ? Number(maxScore) : 100,
      attachment,
      sourceUrl: fileUrl ? String(fileUrl).trim() : '',
      testId: linkedTestId,
    });

    const [populated, students] = await Promise.all([
      Homework.findById(homework._id)
        .populate('classId', 'name')
        .populate('subjectId', 'name code color')
        .populate('testId', 'title durationMinutes'),
      User.find({ role: 'student', classId, isActive: true }).select('_id'),
    ]);

    if (students.length > 0) {
      await Notification.insertMany(
        students.map((st) => ({
          userId: st._id,
          title: linkedTestId
            ? `Yangi onlayn test vazifasi: ${populated.subjectId?.name || 'Fan'}`
            : `Yangi uy vazifasi: ${populated.subjectId?.name || 'Fan'}`,
          message: `${req.user.name} "${title}" vazifasini joyladi. Muddat: ${new Date(deadline).toLocaleDateString('uz-UZ')}`,
          type: linkedTestId ? 'test' : 'homework',
          link: linkedTestId ? `/student/tests?start=${linkedTestId}` : '/student/homeworks',
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: linkedTestId
        ? 'Uy vazifasi va avtomatik onlayn test muvaffaqiyatli yaratildi'
        : 'Uy vazifasi muvaffaqiyatli yaratildi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyHomeworks = async (req, res, next) => {
  try {
    const homeworks = await Homework.find({ teacherId: req.user._id })
      .populate('classId', 'name')
      .populate('subjectId', 'name code color')
      .populate('testId', 'title durationMinutes isActive questions')
      .sort({ createdAt: -1 });

    const hwIds = homeworks.map((h) => h._id);
    const linkedTestIds = homeworks
      .map((h) => h.testId?._id || h.testId)
      .filter(Boolean);

    const [submissions, studentCounts, testAttempts] = await Promise.all([
      Submission.find({ homeworkId: { $in: hwIds } }),
      User.aggregate([
        { $match: { role: 'student', isActive: true, classId: { $ne: null } } },
        { $group: { _id: '$classId', count: { $sum: 1 } } },
      ]),
      linkedTestIds.length
        ? TestAttempt.find({ testId: { $in: linkedTestIds } }).select('testId')
        : [],
    ]);

    const classCountMap = new Map(studentCounts.map((c) => [String(c._id), c.count]));
    const subByHw = new Map();
    submissions.forEach((s) => {
      const k = String(s.homeworkId);
      if (!subByHw.has(k)) subByHw.set(k, { total: 0, graded: 0 });
      const stats = subByHw.get(k);
      stats.total += 1;
      if (s.status === 'graded') stats.graded += 1;
    });

    const attemptsByTest = new Map();
    testAttempts.forEach((a) => {
      const k = String(a.testId);
      attemptsByTest.set(k, (attemptsByTest.get(k) || 0) + 1);
    });

    const data = homeworks.map((hw) => {
      const stats = subByHw.get(String(hw._id)) || { total: 0, graded: 0 };
      const totalStudents = classCountMap.get(String(hw.classId?._id || hw.classId)) || 0;
      const hwObj = hw.toObject();
      const tId = hwObj.testId?._id || hwObj.testId || null;
      const testAttemptCount = tId ? attemptsByTest.get(String(tId)) || 0 : 0;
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
        submissionCount: tId ? testAttemptCount : stats.total,
        gradedCount: tId ? testAttemptCount : stats.graded,
        testAttemptCount,
        totalStudents,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.updateHomework = async (req, res, next) => {
  try {
    const homework = await Homework.findOne({ _id: req.params.id, teacherId: req.user._id });
    if (!homework) {
      return res.status(404).json({ success: false, message: 'Vazifa topilmadi' });
    }

    const { title, description, deadline, maxScore, fileUrl } = req.body;
    if (title) homework.title = title;
    if (description) homework.description = description;
    if (deadline) homework.deadline = deadline;
    if (maxScore) homework.maxScore = Number(maxScore);
    if (fileUrl !== undefined) homework.sourceUrl = String(fileUrl).trim();
    if (req.file) {
      homework.attachment = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        url: `/uploads/${req.file.filename}`,
        mimetype: req.file.mimetype,
        size: req.file.size,
      };
    }

    if (!homework.testId) {
      const { questions, titleSuggestion } = await parseQuestionsFromHomeworkSources({
        filePath: req.file?.path,
        originalName: req.file?.originalname || homework.attachment?.originalName,
        mimetype: req.file?.mimetype || homework.attachment?.mimetype,
        fileUrl: homework.sourceUrl,
        description: homework.description,
      });
      if (questions.length > 0) {
        const createdTest = await createLinkedTestForHomework({
          title: homework.title || titleSuggestion,
          description: homework.description,
          classId: homework.classId,
          subjectId: homework.subjectId,
          teacherId: req.user._id,
          durationMinutes: 20,
          deadline: homework.deadline,
          questions,
        });
        homework.testId = createdTest._id;
      }
    }

    await homework.save();
    const populated = await Homework.findById(homework._id)
      .populate('classId', 'name')
      .populate('subjectId', 'name code color')
      .populate('testId', 'title durationMinutes');

    res.json({
      success: true,
      message: 'Vazifa yangilandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteHomework = async (req, res, next) => {
  try {
    const homework = await Homework.findOne({ _id: req.params.id, teacherId: req.user._id });
    if (!homework) {
      return res.status(404).json({ success: false, message: 'Vazifa topilmadi' });
    }
    await Submission.deleteMany({ homeworkId: homework._id });
    const linkedTestId = homework.testId;
    await homework.deleteOne();

    if (linkedTestId) {
      const stillReferenced = await Homework.exists({ testId: linkedTestId });
      if (!stillReferenced) {
        await Promise.all([
          TestAttempt.deleteMany({ testId: linkedTestId }),
          Test.deleteOne({ _id: linkedTestId, teacherId: req.user._id }),
        ]);
      }
    }

    res.json({ success: true, message: 'Vazifa va uning topshiriqlari o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const hwFilter = { teacherId: req.user._id };
    if (req.query.classId) hwFilter.classId = req.query.classId;
    if (req.query.homeworkId) hwFilter._id = req.query.homeworkId;

    const myHomeworks = await Homework.find(hwFilter).select('_id');
    const hwIds = myHomeworks.map((h) => h._id);

    const subFilter = { homeworkId: { $in: hwIds } };
    if (req.query.status) subFilter.status = req.query.status;

    const submissions = await Submission.find(subFilter)
      .populate('studentId', 'name email loginCode avatarColor classId')
      .populate({
        path: 'homeworkId',
        populate: [
          { path: 'classId', select: 'name' },
          { path: 'subjectId', select: 'name code color' },
        ],
      })
      .sort({ status: 1, submittedAt: -1 });

    res.json({ success: true, data: submissions });
  } catch (error) {
    next(error);
  }
};

exports.gradeSubmission = async (req, res, next) => {
  try {
    const { score, feedback } = req.body;
    const submission = await Submission.findById(req.params.id).populate({
      path: 'homeworkId',
      populate: { path: 'subjectId', select: 'name' },
    });

    if (!submission || !submission.homeworkId) {
      return res.status(404).json({ success: false, message: 'Topshirilgan ish topilmadi' });
    }

    if (String(submission.homeworkId.teacherId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Faqat o‘z vazifangizni baholashingiz mumkin' });
    }

    const numericScore = Number(score);
    const maxScore = submission.homeworkId.maxScore || 100;
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > maxScore) {
      return res.status(400).json({
        success: false,
        message: `Ball 0 dan ${maxScore} gacha bo‘lishi kerak`,
      });
    }

    submission.score = numericScore;
    submission.feedback = feedback ? feedback.trim() : '';
    submission.status = 'graded';
    submission.gradedAt = new Date();
    submission.gradedBy = req.user._id;
    await submission.save();

    await Notification.create({
      userId: submission.studentId,
      title: `Vazifa baholandi: ${submission.homeworkId.title}`,
      message: `${req.user.name} sizning ishingizga ${numericScore}/${maxScore} ball qo‘ydi.${feedback ? ` Izoh: "${feedback}"` : ''}`,
      type: 'grade',
      link: '/student/results',
    });

    const populated = await Submission.findById(submission._id)
      .populate('studentId', 'name email avatarColor')
      .populate({
        path: 'homeworkId',
        populate: [
          { path: 'classId', select: 'name' },
          { path: 'subjectId', select: 'name code color' },
        ],
      });

    res.json({
      success: true,
      message: 'Ish muvaffaqiyatli baholandi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

const createTestAndNotify = async ({
  title,
  description,
  classId,
  subjectId,
  teacherId,
  durationMinutes,
  deadline,
  questions,
}) => {
  const sanitizedQuestions = (questions || []).map((q) => ({
    questionText: String(q.questionText || '').trim(),
    questionType: q.questionType === 'text' ? 'text' : 'choice',
    options: (q.options || []).map((o) => String(o).trim()).filter(Boolean).slice(0, 6),
    correctOptionIndex: Number(q.correctOptionIndex) || 0,
    correctText: String(q.correctText || '').trim(),
    points: Math.max(1, Number(q.points) || 10),
  }));

  const test = await Test.create({
    title: String(title || '').trim(),
    description: description || '',
    classId,
    subjectId,
    teacherId,
    durationMinutes: Number(durationMinutes) || 20,
    deadline,
    questions: sanitizedQuestions,
  });

  const [populated, students] = await Promise.all([
    Test.findById(test._id)
      .populate('classId', 'name')
      .populate('subjectId', 'name code color'),
    User.find({ role: 'student', classId, isActive: true }).select('_id'),
  ]);

  if (students.length > 0) {
    await Notification.insertMany(
      students.map((st) => ({
        userId: st._id,
        title: `Yangi test: ${populated.subjectId?.name || 'Fan'}`,
        message: `"${test.title}" testi tayyor. Muddat: ${new Date(deadline).toLocaleDateString('uz-UZ')}`,
        type: 'test',
        link: '/student/tests',
      }))
    );
  }

  return populated;
};

exports.createTest = async (req, res, next) => {
  try {
    const { title, description, classId, subjectId, durationMinutes, deadline, questions } = req.body;
    const populated = await createTestAndNotify({
      title,
      description,
      classId,
      subjectId,
      teacherId: req.user._id,
      durationMinutes,
      deadline,
      questions,
    });

    res.status(201).json({
      success: true,
      message: 'Test muvaffaqiyatli yaratildi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

const cleanupTempFile = async (file) => {
  if (file?.path) {
    await fs.promises.unlink(file.path).catch(() => {});
  }
};

exports.parseTestFromSource = async (req, res, next) => {
  try {
    const parsed = await parseTestSource({
      filePath: req.file?.path,
      originalName: req.file?.originalname,
      mimetype: req.file?.mimetype,
      fileUrl: req.body?.fileUrl,
    });

    res.json({
      success: true,
      message: `${parsed.questions.length} ta savol avtomatik ajratib olindi`,
      data: parsed,
    });
  } catch (error) {
    res.status(400);
    next(error);
  } finally {
    await cleanupTempFile(req.file);
  }
};

exports.importTestFromSource = async (req, res, next) => {
  try {
    const { title, description, classId, subjectId, durationMinutes, deadline, fileUrl } = req.body;

    const parsed = await parseTestSource({
      filePath: req.file?.path,
      originalName: req.file?.originalname,
      mimetype: req.file?.mimetype,
      fileUrl,
    });

    const finalTitle = (title && String(title).trim()) || parsed.titleSuggestion || 'Avtomatik test';
    const populated = await createTestAndNotify({
      title: finalTitle,
      description,
      classId,
      subjectId,
      teacherId: req.user._id,
      durationMinutes,
      deadline,
      questions: parsed.questions,
    });

    res.status(201).json({
      success: true,
      message: `${parsed.questions.length} ta savoldan iborat onlayn test avtomatik yaratildi`,
      data: populated,
      warnings: parsed.warnings,
      sourceInfo: parsed.sourceInfo,
    });
  } catch (error) {
    if (res.statusCode === 200) res.status(400);
    next(error);
  } finally {
    await cleanupTempFile(req.file);
  }
};

exports.getMyTests = async (req, res, next) => {
  try {
    const tests = await Test.find({ teacherId: req.user._id })
      .populate('classId', 'name')
      .populate('subjectId', 'name code color')
      .sort({ createdAt: -1 });

    const testIds = tests.map((t) => t._id);
    const attempts = await TestAttempt.find({ testId: { $in: testIds } }).populate(
      'studentId',
      'name email loginCode'
    );

    const attemptsByTest = new Map();
    attempts.forEach((a) => {
      const k = String(a.testId);
      if (!attemptsByTest.has(k)) attemptsByTest.set(k, []);
      attemptsByTest.get(k).push(a);
    });

    const data = tests.map((t) => {
      const list = attemptsByTest.get(String(t._id)) || [];
      const avgPct = list.length ? Math.round(list.reduce((s, a) => s + a.percentage, 0) / list.length) : 0;
      return {
        ...t.toObject(),
        attemptsCount: list.length,
        avgPercentage: avgPct,
        attempts: list,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.toggleTestStatus = async (req, res, next) => {
  try {
    const test = await Test.findOne({ _id: req.params.id, teacherId: req.user._id });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test topilmadi' });
    }
    test.isActive = !test.isActive;
    await test.save();
    res.json({
      success: true,
      message: test.isActive ? 'Test faollashtirildi' : 'Test to‘xtatildi',
      data: test,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTest = async (req, res, next) => {
  try {
    const test = await Test.findOne({ _id: req.params.id, teacherId: req.user._id });
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test topilmadi' });
    }
    await Promise.all([
      Homework.updateMany({ testId: test._id }, { $set: { testId: null } }),
      TestAttempt.deleteMany({ testId: test._id }),
      test.deleteOne(),
    ]);
    res.json({ success: true, message: 'Test o‘chirildi' });
  } catch (error) {
    next(error);
  }
};

exports.getResults = async (req, res, next) => {
  try {
    const teacherId = req.user._id;
    const [homeworks, tests] = await Promise.all([
      Homework.find({ teacherId }).select('_id'),
      Test.find({ teacherId }).select('_id'),
    ]);

    const hwIds = homeworks.map((h) => h._id);
    const testIds = tests.map((t) => t._id);

    const [submissions, attempts] = await Promise.all([
      Submission.find({ homeworkId: { $in: hwIds }, status: 'graded' })
        .populate('studentId', 'name email classId')
        .populate({
          path: 'homeworkId',
          select: 'title maxScore subjectId classId testId',
          populate: [
            { path: 'subjectId', select: 'name code color' },
            { path: 'classId', select: 'name' },
          ],
        })
        .sort({ gradedAt: -1 }),
      TestAttempt.find({ testId: { $in: testIds } })
        .populate('studentId', 'name email classId')
        .populate({
          path: 'testId',
          select: 'title subjectId classId',
          populate: [
            { path: 'subjectId', select: 'name code color' },
            { path: 'classId', select: 'name' },
          ],
        })
        .sort({ submittedAt: -1 }),
    ]);

    const pureHomeworkResults = submissions.filter((s) => !s.homeworkId?.testId);

    res.json({
      success: true,
      data: {
        homeworkResults: pureHomeworkResults,
        testResults: attempts,
      },
    });
  } catch (error) {
    next(error);
  }
};
