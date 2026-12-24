const User = require('../models/User');

const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/**
 * Generates a random 4-character lowercase alphanumeric code (e.g. "p2u5").
 */
const generateRandomCode = () => {
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[idx];
  }
  return code;
};

/**
 * Generates a unique 4-character loginCode that does not collide with any existing user.
 */
const generateUniqueStudentCode = async () => {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = generateRandomCode();
    const exists = await User.exists({ loginCode: code });
    if (!exists) return code;
  }
  throw new Error('Unikal 4 xonali kod yaratib bo‘lmadi');
};

/**
 * Ensures MongoDB indexes support optional student emails/codes and assigns
 * a unique 4-character loginCode to any existing student missing one.
 */
const ensureStudentCodes = async () => {
  try {
    const indexes = await User.collection.indexes();
    const emailIdx = indexes.find((idx) => idx.name === 'email_1');
    if (emailIdx && !emailIdx.sparse) {
      await User.collection.dropIndex('email_1');
    }
    await User.syncIndexes();
  } catch (err) {
    if (err.codeName !== 'NamespaceNotFound') {
      console.warn('Indekslarni yangilashda ogohlantirish:', err.message);
    }
  }

  const studentsWithoutCode = await User.find({
    role: 'student',
    $or: [{ loginCode: { $exists: false } }, { loginCode: null }, { loginCode: '' }],
  });

  if (!studentsWithoutCode.length) return;

  for (const student of studentsWithoutCode) {
    let assignedCode = null;
    if (student.email === 'oquvchi@mydream.uz') {
      const taken = await User.exists({ loginCode: 'p2u5' });
      if (!taken) assignedCode = 'p2u5';
    }
    if (!assignedCode) {
      assignedCode = await generateUniqueStudentCode();
    }
    await User.updateOne({ _id: student._id }, { $set: { loginCode: assignedCode } });
  }
};

module.exports = {
  generateUniqueStudentCode,
  ensureStudentCodes,
};
