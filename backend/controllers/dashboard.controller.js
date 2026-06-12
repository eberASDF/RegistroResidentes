const pool = require('../config/db')

async function getDashboard(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
        SUM(CASE WHEN fecha = CURDATE() THEN 1 ELSE 0 END) AS registrosHoy,
        SUM(CASE WHEN tipo = 'RESIDENTE' THEN 1 ELSE 0 END) AS residentes,
        SUM(CASE WHEN tipo = 'VISITANTE' THEN 1 ELSE 0 END) AS visitantes,
        SUM(CASE WHEN tipo = 'ENTREGA' THEN 1 ELSE 0 END) AS entregas
       FROM registros`
    )

    const stats = rows[0] || {}

    res.json({
      success: true,
      registrosHoy: Number(stats.registrosHoy) || 0,
      residentes: Number(stats.residentes) || 0,
      visitantes: Number(stats.visitantes) || 0,
      entregas: Number(stats.entregas) || 0,
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getDashboard,
}
