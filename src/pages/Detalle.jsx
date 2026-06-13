import { useEffect, useState } from 'react'
import { useParams, Link as RouterLink } from 'react-router-dom'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { getRegistroById } from '../services/registroService'
import { TIPO_LABELS, MOVIMIENTO_LABELS, TURNO_LABELS } from '../data/constants'

const TIPO_CHIP_COLORS = {
  RESIDENTE: { bgcolor: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0' },
  VISITANTE: { bgcolor: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' },
  ENTREGA: { bgcolor: '#FFF7ED', color: '#D97706', border: '1px solid #FED7AA' },
}

const MOVIMIENTO_CHIP_COLORS = {
  ENTRADA: { bgcolor: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' },
  SALIDA: { bgcolor: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3' },
}

function Campo({ etiqueta, valor }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 0.5, sm: 2 }}
      sx={{
        py: 2,
        borderBottom: '1px solid #F1F5F9',
        '&:last-child': { borderBottom: 'none' },
      }}
    >
      <Typography
        sx={{ minWidth: 180, fontWeight: 600, fontSize: '0.925rem' }}
        color="text.secondary"
      >
        {etiqueta}
      </Typography>
      <Typography sx={{ fontSize: '0.925rem', color: '#1E293B', fontWeight: 500 }}>
        {valor}
      </Typography>
    </Stack>
  )
}

export default function Detalle() {
  const { id } = useParams()
  const [registro, setRegistro] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadRegistro() {
      try {
        const data = await getRegistroById(id)
        if (active) {
          setRegistro(data)
          setError('')
        }
      } catch (error) {
        if (active) {
          setError(error.message || 'No se pudo cargar el registro solicitado.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadRegistro()

    return () => {
      active = false
    }
  }, [id])

  if (loading || error || !registro) {
    return (
      <>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 800 }}>
          Detalle del Registro
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center', mt: 2 }}>
          <Typography color="text.secondary" sx={{ fontWeight: 500, mb: 3 }}>
            {loading
              ? 'Cargando registro...'
              : error || 'No se encontró el registro solicitado.'}
          </Typography>
          <Button
            component={RouterLink}
            to="/registros/historial"
            variant="contained"
            startIcon={<ArrowBackIcon />}
          >
            Volver al Historial
          </Button>
        </Paper>
      </>
    )
  }

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 800 }}>
        Detalle del Registro
      </Typography>

      <Paper
        sx={{
          p: { xs: 3, sm: 4 },
          mt: 2,
          borderRadius: 4,
          boxShadow: '0 8px 30px rgba(0,0,0,0.03)',
          bgcolor: '#ffffff',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Type & Movement chips at the top */}
        <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
          <Chip
            label={TIPO_LABELS[registro.tipo]}
            sx={{
              fontWeight: 600,
              border: TIPO_CHIP_COLORS[registro.tipo].border,
              bgcolor: TIPO_CHIP_COLORS[registro.tipo].bgcolor,
              color: TIPO_CHIP_COLORS[registro.tipo].color,
            }}
          />
          <Chip
            label={MOVIMIENTO_LABELS[registro.movimiento]}
            sx={{
              fontWeight: 600,
              border: MOVIMIENTO_CHIP_COLORS[registro.movimiento].border,
              bgcolor: MOVIMIENTO_CHIP_COLORS[registro.movimiento].bgcolor,
              color: MOVIMIENTO_CHIP_COLORS[registro.movimiento].color,
            }}
          />
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Stack spacing={0}>
          <Campo etiqueta="Nombre Completo" valor={registro.nombre} />
          <Campo etiqueta="Tipo de Registro" valor={TIPO_LABELS[registro.tipo]} />
          <Campo
            etiqueta="Tipo de Movimiento"
            valor={MOVIMIENTO_LABELS[registro.movimiento]}
          />

          {/* Conditional: Motivo de la visita */}
          {registro.motivo && (
            <Campo etiqueta="Motivo de la Visita" valor={registro.motivo} />
          )}

          {/* Conditional: Residente destinatario */}
          {registro.destinatario && (
            <Campo
              etiqueta="Residente Destinatario"
              valor={registro.destinatario}
            />
          )}

          <Campo etiqueta="Fecha de Registro" valor={registro.fecha} />
          <Campo etiqueta="Hora de Registro" valor={registro.hora} />

          <Divider sx={{ my: 2 }} />

          <Campo etiqueta="Portero Responsable" valor={registro.porteroNombre} />
          <Campo
            etiqueta="Turno de Registro"
            valor={TURNO_LABELS[registro.turnoPortero]}
          />
        </Stack>
      </Paper>

      <Button
        component={RouterLink}
        to="/registros/historial"
        variant="outlined"
        sx={{ mt: 3, py: 1.2, px: 3 }}
        startIcon={<ArrowBackIcon />}
      >
        Volver al Historial
      </Button>
    </>
  )
}
