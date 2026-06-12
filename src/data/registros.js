const STORAGE_KEY = 'registros'

const SEED = [
  {
    id: 1,
    nombre: 'Juan Pérez',
    tipo: 'RESIDENTE',
    movimiento: 'ENTRADA',
    fecha: '2026-06-10',
    hora: '08:15',
    porteroId: 1,
    porteroNombre: 'Portero Mañana',
    turnoPortero: 'MANANA',
  },
  {
    id: 2,
    nombre: 'Uber Eats',
    tipo: 'ENTREGA',
    movimiento: 'ENTRADA',
    fecha: '2026-06-10',
    hora: '09:30',
    destinatario: 'Casa 12',
    porteroId: 2,
    porteroNombre: 'Portero Tarde',
    turnoPortero: 'TARDE',
  },
  {
    id: 3,
    nombre: 'Carlos López',
    tipo: 'VISITANTE',
    movimiento: 'SALIDA',
    fecha: '2026-06-10',
    hora: '11:00',
    motivo: 'Visita familiar',
    porteroId: 2,
    porteroNombre: 'Portero Tarde',
    turnoPortero: 'TARDE',
  },
  {
    id: 4,
    nombre: 'María Gómez',
    tipo: 'RESIDENTE',
    movimiento: 'SALIDA',
    fecha: '2026-06-10',
    hora: '07:45',
    porteroId: 1,
    porteroNombre: 'Portero Mañana',
    turnoPortero: 'MANANA',
  },
  {
    id: 5,
    nombre: 'Pedro Ramírez',
    tipo: 'VISITANTE',
    movimiento: 'ENTRADA',
    fecha: '2026-06-09',
    hora: '16:20',
    motivo: 'Reunión',
    porteroId: 2,
    porteroNombre: 'Portero Tarde',
    turnoPortero: 'TARDE',
  },
  {
    id: 6,
    nombre: 'Rappi',
    tipo: 'ENTREGA',
    movimiento: 'ENTRADA',
    fecha: '2026-06-09',
    hora: '18:05',
    destinatario: 'Departamento B-203',
    porteroId: 2,
    porteroNombre: 'Portero Tarde',
    turnoPortero: 'TARDE',
  },
  {
    id: 7,
    nombre: 'Ana Torres',
    tipo: 'RESIDENTE',
    movimiento: 'ENTRADA',
    fecha: '2026-06-09',
    hora: '08:00',
    porteroId: 1,
    porteroNombre: 'Portero Mañana',
    turnoPortero: 'MANANA',
  },
]

export function getRegistros() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED))
    return SEED
  }
  return JSON.parse(raw)
}

export function getRegistroById(id) {
  return getRegistros().find((registro) => registro.id === Number(id))
}

export function addRegistro(registro) {
  const registros = getRegistros()
  const nextId =
    registros.reduce((max, r) => Math.max(max, r.id), 0) + 1
  const nuevo = { id: nextId, ...registro }
  const actualizados = [...registros, nuevo]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados))
  return nuevo
}
