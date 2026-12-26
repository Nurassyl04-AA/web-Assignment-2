function logger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const shortId = req.id ? req.id.slice(0, 8) : 'no-id';
    console.log(
      `[${new Date().toISOString()}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    );
  });

  next();
}

module.exports = logger;
