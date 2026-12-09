export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  const causeMessage =
    error.cause && typeof error.cause.message === "string" ? ` (${error.cause.message})` : "";
  console.error(`${req.method} ${req.originalUrl}: ${error.message}${causeMessage}`);

  res.status(status).json({
    message:
      status === 503
        ? error.message
        : status >= 500
          ? "Lỗi máy chủ. Kiểm tra cấu hình Supabase."
          : error.message,
  });
}
