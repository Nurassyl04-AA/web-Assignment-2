function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  // Express/body-parser marks malformed JSON with this type and status.
  if (err && (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400))) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON in request body'
      }
    });
  }

  // Keep stack traces on the server only; never send them to the client.
  console.error(err && err.stack ? err.stack : err);

  return res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
      requestId: req.id
    }
  });
}

module.exports = errorHandler;
