const express = require('express');
const { body } = require('express-validator');
const {
  getDashboard,
  getClassesAndSubjects,
  createStudent,
  createHomework,
  getMyHomeworks,
  updateHomework,
  deleteHomework,
  getSubmissions,
  gradeSubmission,
  createTest,
  parseTestFromSource,
  importTestFromSource,
  getMyTests,
  toggleTestStatus,
  deleteTest,
  getResults,
} = require('../controllers/teacherController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('teacher'));

router.get('/dashboard', getDashboard);
router.get('/classes-subjects', getClassesAndSubjects);
router.post(
  '/students',
  [
    body('name').trim().notEmpty().withMessage('O‘quvchi F.I.Sh kiritilishi shart'),
  ],
  handleValidation,
  createStudent
);

router.get('/homeworks', getMyHomeworks);
router.post(
  '/homeworks',
  upload.single('file'),
  [
    body('title').trim().notEmpty().withMessage('Vazifa sarlavhasi kiritilishi shart'),
    body('description').trim().notEmpty().withMessage('Vazifa tavsifi kiritilishi shart'),
    body('classId').notEmpty().withMessage('Sinf tanlanishi shart'),
    body('subjectId').notEmpty().withMessage('Fan tanlanishi shart'),
    body('deadline').notEmpty().withMessage('Muddat belgilanishi shart'),
  ],
  handleValidation,
  createHomework
);
router.put('/homeworks/:id', upload.single('file'), updateHomework);
router.delete('/homeworks/:id', deleteHomework);

router.get('/submissions', getSubmissions);
router.put(
  '/submissions/:id/grade',
  [body('score').isNumeric().withMessage('Ball raqam bo‘lishi kerak')],
  handleValidation,
  gradeSubmission
);

router.get('/tests', getMyTests);
router.post('/tests/parse-source', upload.single('file'), parseTestFromSource);
router.post(
  '/tests/import',
  upload.single('file'),
  [
    body('classId').notEmpty().withMessage('Sinf tanlanishi shart'),
    body('subjectId').notEmpty().withMessage('Fan tanlanishi shart'),
    body('deadline').notEmpty().withMessage('Muddat belgilanishi shart'),
  ],
  handleValidation,
  importTestFromSource
);
router.post(
  '/tests',
  [
    body('title').trim().notEmpty().withMessage('Test nomi kiritilishi shart'),
    body('classId').notEmpty().withMessage('Sinf tanlanishi shart'),
    body('subjectId').notEmpty().withMessage('Fan tanlanishi shart'),
    body('deadline').notEmpty().withMessage('Muddat belgilanishi shart'),
    body('questions').isArray({ min: 1 }).withMessage('Kamida 1 ta savol bo‘lishi kerak'),
  ],
  handleValidation,
  createTest
);
router.patch('/tests/:id/toggle', toggleTestStatus);
router.delete('/tests/:id', deleteTest);

router.get('/results', getResults);

module.exports = router;
