const fs = require('node:fs');
const path = require('node:path');
const Homework = require('../models/Homework');
const Test = require('../models/Test');
const { parseTestSource, parseQuestionsFromText } = require('./testParser');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

/**
 * Extracts quiz questions from a homework's uploaded file, remote URL, or description text.
 */
const parseQuestionsFromHomeworkSources = async ({
  filePath,
  originalName,
  mimetype,
  fileUrl,
  description,
}) => {
  let questions = [];
  let titleSuggestion = '';
  let lastError = null;

  if (filePath && fs.existsSync(filePath)) {
    try {
      const parsed = await parseTestSource({ filePath, originalName, mimetype });
      questions = parsed.questions || [];
      titleSuggestion = parsed.titleSuggestion || '';
    } catch (err) {
      lastError = err;
    }
  }

  if (questions.length === 0 && fileUrl && String(fileUrl).trim()) {
    try {
      const parsed = await parseTestSource({ fileUrl: String(fileUrl).trim() });
      questions = parsed.questions || [];
      if (!titleSuggestion) titleSuggestion = parsed.titleSuggestion || '';
    } catch (err) {
      lastError = err;
    }
  }

  if (questions.length === 0 && description && String(description).trim()) {
    const fromDesc = parseQuestionsFromText(description);
    const hasChoice = fromDesc.some((q) => q.questionType === 'choice');
    if (hasChoice || fromDesc.length >= 2) {
      questions = fromDesc;
    }
  }

  return { questions, titleSuggestion, lastError };
};

/**
 * Creates a Test document from parsed questions and returns it.
 */
const createLinkedTestForHomework = async ({
  title,
  description,
  classId,
  subjectId,
  teacherId,
  durationMinutes,
  deadline,
  questions,
}) => {
  return Test.create({
    title: String(title || '').trim() || 'Onlayn test',
    description: description || '',
    classId,
    subjectId,
    teacherId,
    durationMinutes: Number(durationMinutes) || 20,
    deadline,
    isActive: true,
    questions: questions.map((q) => ({
      questionText: q.questionText,
      questionType: q.questionType || 'choice',
      options: q.options || [],
      correctOptionIndex: q.correctOptionIndex || 0,
      correctText: q.correctText || '',
      points: q.points || 10,
    })),
  });
};

/**
 * Automatically converts any existing unlinked homeworks with test files, links,
 * or inline test questions into online tests at server startup.
 */
const ensureAllHomeworkTests = async () => {
  const candidates = await Homework.find({
    $or: [{ testId: null }, { testId: { $exists: false } }],
  });

  let converted = 0;
  for (const hw of candidates) {
    const filePath = hw.attachment?.filename
      ? path.join(UPLOADS_DIR, path.basename(hw.attachment.filename))
      : '';

    const { questions, titleSuggestion } = await parseQuestionsFromHomeworkSources({
      filePath,
      originalName: hw.attachment?.originalName || hw.attachment?.filename || '',
      mimetype: hw.attachment?.mimetype || '',
      fileUrl: hw.sourceUrl || '',
      description: hw.description || '',
    });

    if (questions.length > 0) {
      const createdTest = await createLinkedTestForHomework({
        title: hw.title || titleSuggestion,
        description: hw.description,
        classId: hw.classId,
        subjectId: hw.subjectId,
        teacherId: hw.teacherId,
        durationMinutes: 20,
        deadline: hw.deadline,
        questions,
      });
      hw.testId = createdTest._id;
      await hw.save();
      converted += 1;
    }
  }

  return converted;
};

module.exports = {
  parseQuestionsFromHomeworkSources,
  createLinkedTestForHomework,
  ensureAllHomeworkTests,
};
