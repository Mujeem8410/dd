const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;

  if (res.headersSent) {
    return next(err);
  }

  console.error(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`,
    err.stack || err.message || err
  );

  res.status(statusCode).json({
    message:
      statusCode === 500
        ? "Something went wrong on the server. Please try again."
        : err.message || "Request failed",
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
