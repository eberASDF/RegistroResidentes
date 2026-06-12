const pool = require('../config/db')

const TIPOS_VALIDOS = ['RESIDENTE', 'VISITANTE', 'ENTREGA']
const MOVIMIENTOS_VALIDOS = ['ENTRADA', 'SALIDA']

function normalizeOptional(value) {
  if (value === undefined || value === null) return null
  const trimmed = String(value).trim()
  return trimmed === '' ? null : trimmed
}

function validateRegistro(data) {
  const nombre = normalizeOptional(data.nombre)
  const tipo = normalizeOptional(data.tipo)
  const movimiento = normalizeOptional(data.movimiento)
  const fecha = normalizeOptional(data.fecha)
  const hora = normalizeOptional(data.hora)
  const motivo = normalizeOptional(data.motivo)
  const destinatario = normalizeOptional(data.destinatario)
  const porteroId = Number(data.porteroId)

  if (!nombre) return 'El nombre es obligatorio'
  if (!tipo) return 'El tipo es obligatorio'
  if (!TIPOS_VALIDOS.includes(tipo)) return 'Tipo de registro invalido'
  if (!movimiento) return 'El movimiento es obligatorio'
  if (!MOVIMIENTOS_VALIDOS.includes(movimiento)) return 'Movimiento invalido'
  if (!fecha) return 'La fecha es obligatoria'
  if (!hora) return 'La hora es obligatoria'
  if (!Number.isInteger(porteroId) || porteroId <= 0) {
    return 'El porteroId es obligatorio'
  }
  if (tipo === 'VISITANTE' && !motivo) {
    return 'El motivo es obligatorio para visitantes'
  }
  if (tipo === 'ENTREGA' && !destinatario) {
    return 'El destinatario es obligatorio para entregas'
  }

  return null
}

function mapRegistro(row) {
  return {
    id: row.id,
    nombre: row.nombre,
    tipo: row.tipo,
    movimiento: row.movimiento,
    fecha: row.fecha,
    hora: row.hora,
    motivo: row.motivo,
    destinatario: row.destinatario,
    porteroId: row.portero_id,
    porteroNombre: row.porteroNombre,
    turno: row.turno,
    createdAt: row.created_at,
  }
}

async function getRegistros(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
        r.*,
        p.nombre AS porteroNombre,
        p.turno
       FROM registros r
       JOIN porteros p
       ON r.portero_id = p.id
       ORDER BY r.fecha DESC, r.hora DESC`
    )

    res.json({
      success: true,
      registros: rows.map(mapRegistro),
    })
  } catch (error) {
    next(error)
  }
}

async function getRegistroById(req, res, next) {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'ID invalido',
      })
    }

    const [rows] = await pool.execute(
      `SELECT
        r.*,
        p.nombre AS porteroNombre,
        p.turno
       FROM registros r
       JOIN porteros p
       ON r.portero_id = p.id
       WHERE r.id = ?
       LIMIT 1`,
      [id]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Registro no encontrado',
      })
    }

    res.json({
      success: true,
      registro: mapRegistro(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

async function createRegistro(req, res, next) {
  try {
    const validationMessage = validateRegistro(req.body)

    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      })
    }

    const nombre = normalizeOptional(req.body.nombre)
    const tipo = normalizeOptional(req.body.tipo)
    const movimiento = normalizeOptional(req.body.movimiento)
    const fecha = normalizeOptional(req.body.fecha)
    const hora = normalizeOptional(req.body.hora)
    const motivo = normalizeOptional(req.body.motivo)
    const destinatario = normalizeOptional(req.body.destinatario)
    const porteroId = Number(req.body.porteroId)

    const [result] = await pool.execute(
      `INSERT INTO registros
        (nombre, tipo, movimiento, fecha, hora, motivo, destinatario, portero_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, tipo, movimiento, fecha, hora, motivo, destinatario, porteroId]
    )

    const [rows] = await pool.execute(
      `SELECT
        r.*,
        p.nombre AS porteroNombre,
        p.turno
       FROM registros r
       JOIN porteros p
       ON r.portero_id = p.id
       WHERE r.id = ?
       LIMIT 1`,
      [result.insertId]
    )

    res.status(201).json({
      success: true,
      registro: mapRegistro(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getRegistros,
  getRegistroById,
  createRegistro,
}
