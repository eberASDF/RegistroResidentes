import { Outlet, useNavigate, Link as RouterLink, useLocation } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import LogoutIcon from '@mui/icons-material/Logout'
import LightModeIcon from '@mui/icons-material/LightMode'
import WbTwilightIcon from '@mui/icons-material/WbTwilight'
import { useAuth } from '../context/AuthContext'
import { TURNO_LABELS } from '../data/constants'
import AppBreadcrumbs from './AppBreadcrumbs'
import logoImg from '../assets/logo.png'

export default function Layout() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const path = location.pathname

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const isInicioActive = path === '/'
  const isNuevoActive = path === '/registros/nuevo'
  const isHistorialActive = path.startsWith('/registros/historial')

  return (
    <>
      <AppBar
        position="static"
        sx={{
          background: 'linear-gradient(90deg, #1565C0 0%, #0D47A1 100%)',
          boxShadow: '0 4px 12px 0 rgba(13, 71, 161, 0.15)',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', py: 1, px: { xs: 2, md: 4 } }}>
          {/* Logo & Nombre */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
              gap: 1.5,
            }}
          >
            <img
              src={logoImg}
              alt="Logo"
              style={{
                height: '36px',
                width: 'auto',
                display: 'block',
              }}
            />
            <Typography
              variant="h6"
              sx={{
                color: '#ffffff',
                fontWeight: 700,
                letterSpacing: '-0.3px',
                fontSize: '1.2rem',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Control de Acceso
            </Typography>
          </Box>

          {/* Enlaces de Navegación */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              component={RouterLink}
              to="/"
              sx={{
                fontSize: '0.875rem',
                fontWeight: isInicioActive ? 700 : 500,
                bgcolor: isInicioActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                px: 2,
                borderRadius: 2,
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Inicio
            </Button>
            <Button
              color="inherit"
              component={RouterLink}
              to="/registros/nuevo"
              sx={{
                fontSize: '0.875rem',
                fontWeight: isNuevoActive ? 700 : 500,
                bgcolor: isNuevoActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                px: 2,
                borderRadius: 2,
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Nuevo Registro
            </Button>
            <Button
              color="inherit"
              component={RouterLink}
              to="/registros/historial"
              sx={{
                fontSize: '0.875rem',
                fontWeight: isHistorialActive ? 700 : 500,
                bgcolor: isHistorialActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                px: 2,
                borderRadius: 2,
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Historial
            </Button>
          </Box>

          {/* Usuario y Turno */}
          {currentUser && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#ffffff', lineHeight: 1.2 }}>
                  {currentUser.nombre}
                </Typography>
                <Box sx={{ mt: 0.25 }}>
                  <Chip
                    icon={
                      currentUser.turno === 'MANANA' ? (
                        <LightModeIcon sx={{ fontSize: '0.85rem !important', color: '#FCD34D !important' }} />
                      ) : (
                        <WbTwilightIcon sx={{ fontSize: '0.85rem !important', color: '#FDBA74 !important' }} />
                      )
                    }
                    label={TURNO_LABELS[currentUser.turno]}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      fontWeight: 600,
                      height: 20,
                      fontSize: '0.7rem',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      '& .MuiChip-label': { px: 1 },
                    }}
                  />
                </Box>
              </Box>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  fontSize: '0.875rem',
                  fontWeight: 700,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  display: { xs: 'flex', md: 'flex' },
                }}
              >
                {currentUser.nombre.charAt(0)}
              </Avatar>
              <Button
                color="inherit"
                onClick={handleLogout}
                size="small"
                startIcon={<LogoutIcon fontSize="small" />}
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  bgcolor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 2,
                  px: 1.5,
                  py: 0.5,
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.18)',
                  },
                }}
              >
                Salir
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="md"
        sx={{
          flex: 1,
          bgcolor: 'transparent',
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ py: 4 }}>
          <AppBreadcrumbs />
          <Outlet />
        </Box>
      </Container>
    </>
  )
}
