
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : error.message || 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
    }),
  })
}
