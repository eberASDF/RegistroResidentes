import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Chip from '@mui/material/Chip'
import AddIcon from '@mui/icons-material/Add'
import HistoryIcon from '@mui/icons-material/History'
import AssessmentIcon from '@mui/icons-material/Assessment'
import HomeIcon from '@mui/icons-material/Home'
import PeopleIcon from '@mui/icons-material/People'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd'
import LightModeIcon from '@mui/icons-material/LightMode'
import WbTwilightIcon from '@mui/icons-material/WbTwilight'
import { useAuth } from '../context/AuthContext'
import { TURNO_LABELS } from '../data/constants'
import { getRegistros } from '../services/registroService'

function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const CARD_CONFIGS = {
  registrosHoy: {
    label: 'Registros Hoy',
    color: '#1565C0',
    icon: <AssessmentIcon sx={{ fontSize: '2rem', color: '#1565C0' }} />,
    description: 'Movimientos registrados hoy',
  },
  residentes: {
    label: 'Residentes',
    color: '#2E7D32',
    icon: <HomeIcon sx={{ fontSize: '2rem', color: '#2E7D32' }} />,
    description: 'Ingresos/Salidas de residentes',
  },
  visitantes: {
    label: 'Visitantes',
    color: '#0288D1',
    icon: <PeopleIcon sx={{ fontSize: '2rem', color: '#0288D1' }} />,
    description: 'Ingresos/Salidas de visitas',
  },
  entregas: {
    label: 'Entregas',
    color: '#E65100',
    icon: <LocalShippingIcon sx={{ fontSize: '2rem', color: '#E65100' }} />,
    description: 'Paquetes y servicios recibidos',
  },
  misRegistros: {
    label: 'Mis Registros',
    color: '#475569',
    icon: <AssignmentIndIcon sx={{ fontSize: '2rem', color: '#475569' }} />,
    description: 'Tus registros del turno actual',
  },
}

function StatCard({ titulo, valor, color, icon, description }) {
  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Card
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          bgcolor: '#ffffff',
          borderRadius: 3,
          p: 2.5,
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-3px)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            borderColor: color,
          },
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            bgcolor: color,
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: `${color}10`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              color: color,
              lineHeight: 1,
            }}
          >
            {valor}
          </Typography>
        </Box>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            color: '#1E293B',
            mb: 0.5,
            fontSize: '1rem',
          }}
        >
          {titulo}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            fontSize: '0.825rem',
            lineHeight: 1.4,
          }}
        >
          {description}
        </Typography>
      </Card>
    </Grid>
  )
}

export default function Dashboard() {
  const { currentUser } = useAuth()
  const [registros, setRegistros] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadRegistros() {
      try {
        const data = await getRegistros()
        if (active) {
          setRegistros(data)
          setError('')
        }
      } catch (error) {
        if (active) {
          setError(error.message || 'No se pudieron cargar los registros.')
        }
      }
    }

    loadRegistros()

    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const hoy = todayISO()
    const registrosHoy = registros.filter((r) => r.fecha === hoy)

    return {
      registrosHoy: registrosHoy.length,
      residentes: registrosHoy.filter((r) => r.tipo === 'RESIDENTE').length,
      visitantes: registrosHoy.filter((r) => r.tipo === 'VISITANTE').length,
      entregas: registrosHoy.filter((r) => r.tipo === 'ENTREGA').length,
      misRegistros: registrosHoy.filter((r) => r.porteroId === currentUser.id)
        .length,
    }
  }, [currentUser, registros])

  return (
    <>
      {/* Welcome header */}
      <Paper
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #F8FAFC 0%, #EFF6FF 100%)',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, color: '#1E293B' }}>
            ¡Buen día, {currentUser.nombre}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Bienvenido al panel del Sistema de Control de Acceso.
          </Typography>
        </Box>
        <Chip
          icon={
            currentUser.turno === 'MANANA' ? (
              <LightModeIcon sx={{ color: '#D97706 !important' }} />
            ) : (
              <WbTwilightIcon sx={{ color: '#EA580C !important' }} />
            )
          }
          label={`Turno Activo: ${TURNO_LABELS[currentUser.turno]}`}
          sx={{
            fontWeight: 600,
            px: 1.5,
            py: 2,
            borderRadius: 3,
            bgcolor: '#ffffff',
            border: '1px solid #E2E8F0',
            color: '#1E293B',
          }}
        />
      </Paper>

      {error && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#ffffff' }}>
          <Typography color="error" sx={{ fontWeight: 600 }}>
            {error}
          </Typography>
        </Paper>
      )}

      {/* Stats cards */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {Object.entries(CARD_CONFIGS).map(([key, config]) => (
          <StatCard
            key={key}
            titulo={config.label}
            valor={stats[key]}
            color={config.color}
            icon={config.icon}
            description={config.description}
          />
        ))}
      </Grid>

      {/* Quick actions */}
      <Typography
        variant="subtitle2"
        color="text.secondary"
        sx={{
          mb: 2,
          textTransform: 'uppercase',
          fontSize: '0.75rem',
          letterSpacing: '0.5px',
          fontWeight: 700,
        }}
      >
        Acciones rápidas
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card
            component={RouterLink}
            to="/registros/nuevo"
            id="btn-nuevo-registro"
            sx={{
              display: 'flex',
              alignItems: 'center',
              p: 3,
              textDecoration: 'none',
              bgcolor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: 4,
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -8px rgba(21, 101, 192, 0.25)',
                borderColor: '#1565C0',
                '& .icon-container': {
                  bgcolor: '#1565C0',
                  color: '#ffffff',
                },
              },
            }}
          >
            <Box
              className="icon-container"
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: 'rgba(21, 101, 192, 0.08)',
                color: '#1565C0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 3,
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <AddIcon sx={{ fontSize: '2.2rem' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                Nueva Entrada / Registro
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Registrar un nuevo acceso o salida de residentes, visitantes o entregas al conjunto.
              </Typography>
            </Box>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <Card
            component={RouterLink}
            to="/registros/historial"
            id="btn-ver-historial"
            sx={{
              display: 'flex',
              alignItems: 'center',
              p: 3,
              textDecoration: 'none',
              bgcolor: '#ffffff',
              border: '1px solid #E2E8F0',
              borderRadius: 4,
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -8px rgba(21, 101, 192, 0.25)',
                borderColor: '#1565C0',
                '& .icon-container': {
                  bgcolor: '#1565C0',
                  color: '#ffffff',
                },
              },
            }}
          >
            <Box
              className="icon-container"
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: 'rgba(21, 101, 192, 0.08)',
                color: '#1565C0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 3,
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <HistoryIcon sx={{ fontSize: '2.2rem' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E293B', mb: 0.5 }}>
                Historial de Accesos
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Consultar los movimientos y registros anteriores almacenados en el sistema.
              </Typography>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}
