import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import NuevoRegistro from './pages/NuevoRegistro'
import Historial from './pages/Historial'
import Detalle from './pages/Detalle'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/registros/nuevo" element={<NuevoRegistro />} />
        <Route path="/registros/historial" element={<Historial />} />
        <Route path="/registros/historial/:id" element={<Detalle />} />
      </Route>
    </Routes>
  )
}

export default App
