const express = require('express')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/auth.routes')
const registrosRoutes = require('./routes/registros.routes')
const dashboardRoutes = require('./routes/dashboard.routes')
const errorHandler = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Sistema de Control de Accesos Residenciales',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/registros', registrosRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
  })
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Servidor backend ejecutandose en puerto ${PORT}`)
})
