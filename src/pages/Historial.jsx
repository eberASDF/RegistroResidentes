import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Card from '@mui/material/Card'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import { getRegistros } from '../services/registroService'
import { TIPO_LABELS, MOVIMIENTO_LABELS } from '../data/constants'

const FILTROS_TIPO = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'RESIDENTE', label: 'Residentes' },
  { value: 'VISITANTE', label: 'Visitantes' },
  { value: 'ENTREGA', label: 'Entregas' },
]

const TIPO_CHIP_COLORS = {
  RESIDENTE: { bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' },
  VISITANTE: { bgcolor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' },
  ENTREGA: { bgcolor: '#FFF7ED', color: '#D97706', border: '1px solid #FED7AA' },
}

const MOVIMIENTO_CHIP_COLORS = {
  ENTRADA: { bgcolor: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' },
  SALIDA: { bgcolor: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3' },
}

function formatearFechaLimpia(fechaString) {
  if (!fechaString) return ''
  const partes = fechaString.split('-')
  if (partes.length !== 3) return fechaString

  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]

  const anio = partes[0]
  const mesIdx = parseInt(partes[1], 10) - 1
  const dia = parseInt(partes[2], 10)

  return `${dia} ${meses[mesIdx]} ${anio}`
}

export default function Historial() {
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('TODOS')
  const [diasPlegados, setDiasPlegados] = useState({})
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

  function toggleDia(fecha) {
    setDiasPlegados((current) => ({
      ...current,
      [fecha]: !current[fecha],
    }))
  }

  const grupos = useMemo(() => {
    const filtrados = registros.filter((registro) => {
      const coincideNombre = registro.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase())
      const coincideTipo = tipo === 'TODOS' || registro.tipo === tipo
      return coincideNombre && coincideTipo
    })

    const ordenados = [...filtrados].sort((a, b) => {
      const fechaHoraA = `${a.fecha} ${a.hora}`
      const fechaHoraB = `${b.fecha} ${b.hora}`
      return fechaHoraB.localeCompare(fechaHoraA)
    })

    const agrupados = new Map()
    for (const registro of ordenados) {
      if (!agrupados.has(registro.fecha)) {
        agrupados.set(registro.fecha, [])
      }
      agrupados.get(registro.fecha).push(registro)
    }

    return Array.from(agrupados.entries())
  }, [busqueda, registros, tipo])

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 800, mb: 3 }}>
        Historial de Accesos
      </Typography>

      {/* Filtros */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mb: 4,
          flexWrap: 'wrap',
        }}
      >
        <TextField
          id="filtro-busqueda"
          label="Buscar por nombre"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 240 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          id="filtro-tipo"
          select
          label="Tipo de Registro"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          sx={{ minWidth: 180 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <FilterListIcon sx={{ color: 'text.secondary', mr: 0.5 }} />
                </InputAdornment>
              ),
            },
          }}
        >
          {FILTROS_TIPO.map((opcion) => (
            <MenuItem key={opcion.value} value={opcion.value}>
              {opcion.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {error && (
        <Card sx={{ p: 3, mb: 3, textAlign: 'center', bgcolor: '#ffffff' }}>
          <Typography color="error" sx={{ fontWeight: 600 }}>
            {error}
          </Typography>
        </Card>
      )}

      {!error && grupos.length === 0 && (
        <Card sx={{ p: 4, textAlign: 'center', bgcolor: '#ffffff' }}>
          <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
            No se encontraron registros de accesos en este momento.
          </Typography>
        </Card>
      )}

      {grupos.map(([fecha, registros]) => {
        const estaPlegado = Boolean(diasPlegados[fecha])

        return (
        <Box key={fecha} sx={{ mb: 4 }}>
          {/* Header de Fecha Agrupada */}
          <Box
            component="button"
            type="button"
            onClick={() => toggleDia(fecha)}
            aria-expanded={!estaPlegado}
            aria-controls={`registros-${fecha}`}
            sx={{
              mt: 3,
              mb: 2,
              p: 0,
              width: '100%',
              border: 0,
              bgcolor: 'transparent',
              cursor: 'pointer',
              font: 'inherit',
              textAlign: 'left',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: '#1565C0',
                fontSize: '0.9rem',
                fontWeight: 700,
                letterSpacing: '0.5px',
                mb: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                '&::before': {
                  content: '""',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  bgcolor: '#1565C0',
                },
                '&::after': {
                  content: '""',
                  flexGrow: 1,
                  height: '2px',
                  bgcolor: '#E2E8F0',
                },
              }}
            >
              {formatearFechaLimpia(fecha)}
              <Chip
                label={`${registros.length} ${registros.length === 1 ? 'registro' : 'registros'}`}
                size="small"
                sx={{
                  height: 22,
                  borderRadius: '6px',
                  bgcolor: '#EFF6FF',
                  color: '#1565C0',
                  fontWeight: 700,
                  border: '1px solid #BFDBFE',
                }}
              />
              <IconButton
                component="span"
                size="small"
                aria-label={estaPlegado ? 'Desplegar registros del dia' : 'Plegar registros del dia'}
                sx={{
                  color: '#1565C0',
                  border: '1px solid #BFDBFE',
                  bgcolor: '#FFFFFF',
                  '&:hover': { bgcolor: '#EFF6FF' },
                }}
              >
                {estaPlegado ? <KeyboardArrowDownIcon /> : <KeyboardArrowUpIcon />}
              </IconButton>
            </Typography>
          </Box>

          {/* Tarjetas de Registro */}
          <Collapse in={!estaPlegado} timeout={220} unmountOnExit>
            <Stack id={`registros-${fecha}`} spacing={2}>
              {registros.map((registro) => (
                <Card
                  key={registro.id}
                  component={RouterLink}
                  to={`/registros/historial/${registro.id}`}
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    p: 2.5,
                    textDecoration: 'none',
                    bgcolor: '#ffffff',
                    borderRadius: 3,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.02)',
                    transition: 'all 0.2s ease-in-out',
                    gap: 2,
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 16px -4px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
                      borderColor: '#1565C0',
                    },
                  }}
                >
                {/* Left Side: Time & Name */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                  {/* Highlighted Time */}
                  <Box
                    sx={{
                      px: 2,
                      py: 1,
                      borderRadius: 2,
                      bgcolor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      textAlign: 'center',
                      minWidth: 80,
                    }}
                  >
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: '#1565C0',
                        fontSize: '1.1rem',
                        lineHeight: 1,
                      }}
                    >
                      {registro.hora}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: '0.65rem',
                        color: 'text.secondary',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                      }}
                    >
                      Hora
                    </Typography>
                  </Box>

                  {/* Name & Subtitles */}
                  <Box>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 700,
                        color: '#1E293B',
                        lineHeight: 1.2,
                        mb: 0.5,
                      }}
                    >
                      {registro.nombre}
                    </Typography>

                    {/* Conditional subtext details */}
                    {registro.tipo === 'VISITANTE' && registro.motivo && (
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', color: '#2563EB', fontWeight: 600 }}
                      >
                        Motivo: {registro.motivo}
                      </Typography>
                    )}
                    {registro.tipo === 'ENTREGA' && registro.destinatario && (
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', color: '#D97706', fontWeight: 600 }}
                      >
                        Destinatario: {registro.destinatario}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {/* Right Side: Badges & Responsible */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'row', sm: 'column' },
                    alignItems: { xs: 'center', sm: 'flex-end' },
                    justifyContent: 'space-between',
                    width: { xs: '100%', sm: 'auto' },
                    gap: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1}>
                    <Chip
                      label={TIPO_LABELS[registro.tipo]}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        height: 22,
                        borderRadius: '6px',
                        border: TIPO_CHIP_COLORS[registro.tipo].border,
                        bgcolor: TIPO_CHIP_COLORS[registro.tipo].bgcolor,
                        color: TIPO_CHIP_COLORS[registro.tipo].color,
                      }}
                    />
                    <Chip
                      label={MOVIMIENTO_LABELS[registro.movimiento]}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        height: 22,
                        borderRadius: '6px',
                        border: MOVIMIENTO_CHIP_COLORS[registro.movimiento].border,
                        bgcolor: MOVIMIENTO_CHIP_COLORS[registro.movimiento].bgcolor,
                        color: MOVIMIENTO_CHIP_COLORS[registro.movimiento].color,
                      }}
                    />
                  </Stack>

                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      fontSize: '0.75rem',
                      display: 'block',
                    }}
                  >
                    Registrado por: <b>{registro.porteroNombre}</b>
                  </Typography>
                </Box>
                </Card>
              ))}
            </Stack>
          </Collapse>
        </Box>
        )
      })}
    </>
  )
}
