export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const requestedStatus = err.statusCode || err.status || (err.name === "MulterError" ? 400 : 500);
  const status = requestedStatus >= 400 && requestedStatus < 600 ? requestedStatus : 500;
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "A server error occurred. Check server logs."
    : err.message || "Unexpected server error.";
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}: ${err.message}`);
  res.status(status).json({ error: message });
}
