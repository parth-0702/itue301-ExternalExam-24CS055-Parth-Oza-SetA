module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(function (item) {
      return item.path === 'password' ? 'Password is required.' : item.message;
    });
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'Email already registered.' : 'That record already exists.';
    return res.status(409).json({ success: false, message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ' + error.path + '.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON body.' });
  }

  console.error('Request failed:', error.name);
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
};
