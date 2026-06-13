import { createContext, useContext, useState } from 'react'
import { loginRequest } from '../services/authService'

const STORAGE_KEY = 'currentUser'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  })

  async function login(username, password) {
    const usuario = await loginRequest(username, password)
    setCurrentUser(usuario)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario))
    return usuario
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
