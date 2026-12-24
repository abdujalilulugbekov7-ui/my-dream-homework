const express = require('express');
const { body } = require('express-validator');
const {
  getDashboard,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getClasses,
  createClass,
  updateClass,
  updateClassSchedule,
  deleteClass,
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getHomeworksControl,
  getReports,
  getStatistics,
} = require('../controllers/directorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('director'));

router.get('/dashboard', getDashboard);

router.get('/students', getStudents);
router.post(
  '/students',
  [
    body('name').trim().notEmpty().withMessage('O‘quvchi F.I.Sh kiritilishi shart'),
  ],
  handleValidation,
  createStudent
);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);

router.get('/teachers', getTeachers);
router.post(
  '/teachers',
  [
    body('name').trim().notEmpty().withMessage('O‘qituvchi F.I.Sh kiritilishi shart'),
    body('email').isEmail().withMessage('To‘g‘ri email kiriting'),
  ],
  handleValidation,
  createTeacher
);
router.put('/teachers/:id', updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

router.get('/classes', getClasses);
router.post(
  '/classes',
  [
    body('name').trim().notEmpty().withMessage('Sinf nomi kiritilishi shart'),
    body('gradeLevel').isInt({ min: 1, max: 11 }).withMessage('Sinf darajasi 1-11 oralig‘ida bo‘lishi kerak'),
  ],
  handleValidation,
  createClass
);
router.put('/classes/:id', updateClass);
router.put('/classes/:id/schedule', updateClassSchedule);
router.delete('/classes/:id', deleteClass);

router.get('/subjects', getSubjects);
router.post(
  '/subjects',
  [
    body('name').trim().notEmpty().withMessage('Fan nomi kiritilishi shart'),
    body('code').trim().notEmpty().withMessage('Fan kodi kiritilishi shart'),
  ],
  handleValidation,
  createSubject
);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

router.get('/homeworks', getHomeworksControl);
router.get('/reports', getReports);
router.get('/statistics', getStatistics);

module.exports = router;
