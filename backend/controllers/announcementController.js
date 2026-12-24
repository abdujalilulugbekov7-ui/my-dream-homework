const Announcement = require('../models/Announcement');
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.getAnnouncements = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      const classId = req.user.classId?._id || req.user.classId;
      query = {
        $or: [
          { targetRole: 'all' },
          { targetRole: 'student', targetClassId: null },
          ...(classId ? [{ targetRole: 'student', targetClassId: classId }] : []),
        ],
      };
    } else if (req.user.role === 'teacher') {
      query = {
        $or: [{ targetRole: 'all' }, { targetRole: 'teacher' }, { authorId: req.user._id }],
      };
    }

    const announcements = await Announcement.find(query)
      .populate('authorId', 'name role')
      .populate('targetClassId', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: announcements });
  } catch (error) {
    next(error);
  }
};

exports.createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, targetRole, targetClassId, priority } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      authorId: req.user._id,
      targetRole: targetRole || 'all',
      targetClassId: targetClassId || null,
      priority: priority || 'oddiy',
    });

    const userFilter = { _id: { $ne: req.user._id }, isActive: true };
    if (targetClassId) {
      userFilter.role = 'student';
      userFilter.classId = targetClassId;
    } else if (targetRole === 'student' || targetRole === 'teacher') {
      userFilter.role = targetRole;
    }

    const recipients = await User.find(userFilter).select('_id role');
    if (recipients.length > 0) {
      await Notification.insertMany(
        recipients.map((u) => ({
          userId: u._id,
          title: `Yangi e’lon: ${title}`,
          message: content.slice(0, 120) + (content.length > 120 ? '...' : ''),
          type: 'announcement',
          link: u.role === 'student' ? '/student/notifications' : u.role === 'teacher' ? '/teacher/announcements' : '/director',
        }))
      );
    }

    const populated = await Announcement.findById(announcement._id)
      .populate('authorId', 'name role')
      .populate('targetClassId', 'name');

    res.status(201).json({
      success: true,
      message: 'E’lon muvaffaqiyatli e’lon qilindi',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'E’lon topilmadi' });
    }

    if (req.user.role !== 'director' && String(announcement.authorId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Faqat muallif yoki direktor o‘chirishi mumkin' });
    }

    await announcement.deleteOne();
    res.json({ success: true, message: 'E’lon o‘chirildi' });
  } catch (error) {
    next(error);
  }
};
