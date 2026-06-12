function errorHandler(error, req, res, next) {
  console.error(error)

  const statusCode = error.statusCode || 500
  const message = error.publicMessage || 'Error interno del servidor'

  res.status(statusCode).json({
    success: false,
    message,
  })
}

module.exports = errorHandler
