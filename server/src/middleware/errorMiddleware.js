const multer = require("multer");

const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Server error";

  if (err instanceof multer.MulterError) {
    statusCode = 400;

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Image must be 5MB or less";
    }
  }

  if (message === "Only image uploads are allowed") {
    statusCode = 400;
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };
