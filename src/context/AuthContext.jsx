import { createContext, useContext, useState } from 'react'
import { USUARIOS } from '../data/usuarios'

const STORAGE_KEY = 'currentUser'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  })

  function login(username, password) {
    const usuario = USUARIOS.find(
      (u) => u.username === username && u.password === password
    )
    if (!usuario) return false

    const { password: _password, ...usuarioSinPassword } = usuario
    setCurrentUser(usuarioSinPassword)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarioSinPassword))
    return true
  }

  function logout() {
    setCurrentUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
