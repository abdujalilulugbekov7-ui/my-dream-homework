const express = require('express');
const {
  getDashboard,
  getHomeworks,
  submitHomework,
  openHomeworkAsTest,
  getSchedule,
  getTests,
  submitTest,
  getResults,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, authorize('student'));

router.get('/dashboard', getDashboard);
router.get('/homeworks', getHomeworks);
router.post('/homeworks/:homeworkId/open-test', openHomeworkAsTest);
router.post('/homeworks/:homeworkId/submit', upload.single('file'), submitHomework);
router.get('/schedule', getSchedule);
router.get('/tests', getTests);
router.post('/tests/:testId/submit', submitTest);
router.get('/results', getResults);

module.exports = router;
