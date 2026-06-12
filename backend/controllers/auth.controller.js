const pool = require('../config/db')

async function login(req, res, next) {
  try {
    const { usuario, password } = req.body

    if (!usuario || !password) {
      return res.status(400).json({
        success: false,
        message: 'Usuario y password son obligatorios',
      })
    }

    const [rows] = await pool.execute(
      `SELECT id, nombre, turno
       FROM porteros
       WHERE usuario = ? AND password = ?
       LIMIT 1`,
      [usuario, password]
    )

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas',
      })
    }

    const user = rows[0]

    res.json({
      success: true,
      user: {
        id: user.id,
        nombre: user.nombre,
        turno: user.turno,
      },
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  login,
}
