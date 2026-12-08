const { performance } = require('node:perf_hooks');

module.exports = function requestLogger(req, res, next) {
  const start = performance.now();
  res.on('finish', function () {
    const ms = (performance.now() - start).toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl.split('?')[0]}] [${res.statusCode}] [${ms} ms]`);
  });
  next();
};
