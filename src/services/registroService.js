import { get, post } from './api'

function normalizeFecha(fecha) {
  if (!fecha) return ''
  return String(fecha).slice(0, 10)
}

function normalizeHora(hora) {
  if (!hora) return ''
  return String(hora).slice(0, 5)
}

function normalizeRegistro(registro) {
  return {
    ...registro,
    fecha: normalizeFecha(registro.fecha),
    hora: normalizeHora(registro.hora),
    porteroId: registro.porteroId ?? registro.portero_id,
    porteroNombre: registro.porteroNombre,
    turnoPortero: registro.turnoPortero || registro.turno,
  }
}

export async function getRegistros() {
  const data = await get('/registros')
  return (data?.registros || []).map(normalizeRegistro)
}

export async function getRegistroById(id) {
  const data = await get(`/registros/${id}`)
  return data?.registro ? normalizeRegistro(data.registro) : null
}

export async function createRegistro(registro) {
  const data = await post('/registros', registro)
  return data?.registro ? normalizeRegistro(data.registro) : null
}
