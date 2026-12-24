const notFound = (req, res, next) => {
  const error = new Error(`Manzil topilmadi: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Serverda ichki xatolik yuz berdi';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Noto‘g‘ri ID formati yuborildi';
  }

  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    if (field === 'email') {
      message = 'Ushbu email manzili bilan foydalanuvchi allaqachon mavjud';
    } else if (field === 'loginCode') {
      message = 'Ushbu kirish kodi allaqachon band';
    } else {
      message = `Bunday qiymat allaqachon mavjud (${field})`;
    }
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Fayl hajmi 10 MB dan oshmasligi kerak';
    } else {
      message = `Fayl yuklashda xatolik: ${err.message}`;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
