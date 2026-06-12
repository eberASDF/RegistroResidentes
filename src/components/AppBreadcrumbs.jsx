import { Link as RouterLink, useMatch } from 'react-router-dom'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import HomeIcon from '@mui/icons-material/Home'

const HOME_CRUMB = { label: 'Inicio', to: '/', icon: true }
const REGISTROS_CRUMB = { label: 'Registros', to: '/registros/historial' }
const HISTORIAL_CRUMB = { label: 'Historial', to: '/registros/historial' }

export default function AppBreadcrumbs() {
  const matchLogin = useMatch('/login')
  const matchNuevo = useMatch('/registros/nuevo')
  const matchHistorial = useMatch('/registros/historial')
  const matchDetalle = useMatch('/registros/historial/:id')

  let crumbs = [HOME_CRUMB]

  if (matchLogin) {
    crumbs = [{ label: 'Iniciar Sesión' }]
  } else if (matchNuevo) {
    crumbs = [HOME_CRUMB, REGISTROS_CRUMB, { label: 'Nuevo' }]
  } else if (matchDetalle) {
    crumbs = [
      HOME_CRUMB,
      REGISTROS_CRUMB,
      HISTORIAL_CRUMB,
      { label: 'Detalle' },
    ]
  } else if (matchHistorial) {
    crumbs = [HOME_CRUMB, REGISTROS_CRUMB, { label: 'Historial' }]
  }

  return (
    <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1

        if (isLast || !crumb.to) {
          return (
            <Typography
              key={crumb.label}
              sx={{
                fontWeight: 600,
                color: '#1565C0',
              }}
            >
              {crumb.label}
            </Typography>
          )
        }

        return (
          <Link
            component={RouterLink}
            to={crumb.to}
            underline="hover"
            color="inherit"
            key={crumb.label}
            sx={{ display: 'flex', alignItems: 'center' }}
          >
            {crumb.icon && <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />}
            {crumb.label}
          </Link>
        )
      })}
    </Breadcrumbs>
  )
}
