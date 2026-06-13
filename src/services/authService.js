import { post } from './api'

export async function loginRequest(username, password) {
  const data = await post('/auth/login', {
    username,
    usuario: username,
    password,
  })

  const user = data?.user || data

  return {
    id: user.id,
    username: user.username || username,
    nombre: user.nombre,
    turno: user.turno,
  }
}
