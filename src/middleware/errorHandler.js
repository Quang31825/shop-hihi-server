export function notFound(req, res) {
  res.status(404).json({
    message: `Không tìm thấy ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === "23503" && error.status !== 409) {
    return res.status(400).json({
      message: "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)",
    });
  }
  if (error.code === "23503" && error.status === 409) {
    return res.status(409).json({
      message:
        "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)",
    });
  }
  if (error.code === "23505") {
    return res.status(409).json({ message: "Dữ liệu bị trùng" });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Nội dung JSON không hợp lệ" });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error(error);
  }
  res.status(status).json({
    message:
      status === 503
        ? error.message
        : status >= 500
          ? "Lỗi máy chủ, vui lòng thử lại sau"
          : error.message,
  });
}
