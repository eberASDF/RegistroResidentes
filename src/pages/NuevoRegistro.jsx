import { useState } from 'react'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'
import Collapse from '@mui/material/Collapse'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import InputAdornment from '@mui/material/InputAdornment'
import PersonIcon from '@mui/icons-material/Person'
import HomeIcon from '@mui/icons-material/Home'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import AssignmentIcon from '@mui/icons-material/Assignment'
import HomeWorkIcon from '@mui/icons-material/HomeWork'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { useAuth } from '../context/AuthContext'
import { TURNO_LABELS } from '../data/constants'
import { createRegistro } from '../services/registroService'

function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function nowHHMM() {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

const MAX_LENGTHS = {
  nombre: 50,
  motivo: 200,
  destinatario: 200,
}

function createInitialState() {
  return {
    nombre: '',
    tipo: 'RESIDENTE',
    movimiento: 'ENTRADA',
    fecha: todayISO(),
    hora: nowHHMM(),
    motivo: '',
    destinatario: '',
  }
}

export default function NuevoRegistro() {
  const { currentUser } = useAuth()
  const [form, setForm] = useState(createInitialState)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [saving, setSaving] = useState(false)

  function validateForm(currentForm) {
    const nextErrors = {}
    const today = todayISO()

    if (!currentForm.nombre.trim()) {
      nextErrors.nombre = 'El nombre es obligatorio.'
    }
    if (currentForm.nombre.length > MAX_LENGTHS.nombre) {
      nextErrors.nombre = `Máximo ${MAX_LENGTHS.nombre} caracteres.`
    }
    if (currentForm.fecha !== today) {
      nextErrors.fecha = 'La fecha debe ser la fecha actual.'
    }
    if (!currentForm.hora) {
      nextErrors.hora = 'La hora es obligatoria.'
    }
    if (currentForm.motivo.length > MAX_LENGTHS.motivo) {
      nextErrors.motivo = `Máximo ${MAX_LENGTHS.motivo} caracteres.`
    }
    if (currentForm.destinatario.length > MAX_LENGTHS.destinatario) {
      nextErrors.destinatario = `Máximo ${MAX_LENGTHS.destinatario} caracteres.`
    }
    if (currentForm.tipo === 'VISITANTE' && !currentForm.motivo.trim()) {
      nextErrors.motivo = 'El motivo de la visita es obligatorio.'
    }
    if (currentForm.tipo === 'ENTREGA' && !currentForm.destinatario.trim()) {
      nextErrors.destinatario = 'El residente destinatario es obligatorio.'
    }

    return nextErrors
  }

  function handleChange(field) {
    return (event) => {
      const limit = MAX_LENGTHS[field]
      const value = limit ? event.target.value.slice(0, limit) : event.target.value
      const newForm = { ...form, [field]: value }
      // Clear conditional fields when changing type
      if (field === 'tipo') {
        newForm.motivo = ''
        newForm.destinatario = ''
      }
      if (field === 'fecha') {
        newForm.fecha = todayISO()
      }
      if (field === 'hora') {
        newForm.hora = nowHHMM()
      }
      setForm(newForm)
      setSuccess(false)
      setRequestError('')
      setErrors((currentErrors) => {
        const nextErrors = { ...currentErrors }
        delete nextErrors[field]
        if (field === 'tipo') {
          delete nextErrors.motivo
          delete nextErrors.destinatario
        }
        return nextErrors
      })
    }
  }

  function buildHelperText(field) {
    const limit = MAX_LENGTHS[field]
    const length = form[field].length
    const counter = `${length}/${limit}`
    const maxMessage = length >= limit ? `Máximo ${limit} caracteres (${counter})` : counter

    return errors[field] ? `${errors[field]} ${counter}` : maxMessage
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setRequestError('')

    const formToSubmit = {
      ...form,
      fecha: todayISO(),
      hora: nowHHMM(),
      nombre: form.nombre.slice(0, MAX_LENGTHS.nombre),
      motivo: form.motivo.slice(0, MAX_LENGTHS.motivo),
      destinatario: form.destinatario.slice(0, MAX_LENGTHS.destinatario),
    }
    setForm(formToSubmit)

    const nextErrors = validateForm(formToSubmit)
    if (Object.keys(nextErrors).length > 0) {
      setSuccess(false)
      setErrors(nextErrors)
      return
    }

    const registro = {
      nombre: formToSubmit.nombre.trim(),
      tipo: formToSubmit.tipo,
      movimiento: formToSubmit.movimiento,
      fecha: formToSubmit.fecha,
      hora: formToSubmit.hora,
      porteroId: currentUser.id,
      porteroNombre: currentUser.nombre,
      turnoPortero: currentUser.turno,
    }

    // Add conditional fields only when relevant
    if (formToSubmit.tipo === 'VISITANTE' && formToSubmit.motivo.trim()) {
      registro.motivo = formToSubmit.motivo.trim()
    }
    if (formToSubmit.tipo === 'ENTREGA' && formToSubmit.destinatario.trim()) {
      registro.destinatario = formToSubmit.destinatario.trim()
    }

    setSaving(true)

    try {
      await createRegistro(registro)
      setSuccess(true)
      setErrors({})
      setForm(createInitialState())
    } catch (error) {
      setSuccess(false)
      setRequestError(error.message || 'No se pudo guardar el registro.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 800, mb: 3 }}>
        Nuevo Registro
      </Typography>

      <Paper
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          boxShadow: '0 8px 30px rgba(0,0,0,0.03)',
          bgcolor: '#ffffff',
          border: '1px solid #E2E8F0',
        }}
      >
        <Box component="form" onSubmit={handleSubmit} noValidate>
          {/* Nombre */}
          <TextField
            id="campo-nombre"
            label="Nombre Completo"
            fullWidth
            margin="normal"
            value={form.nombre}
            onChange={handleChange('nombre')}
            required
            error={Boolean(errors.nombre)}
            helperText={buildHelperText('nombre')}
            autoFocus
            placeholder="Nombre de la persona o servicio (Ej: Uber Eats, Ana Torres)"
            slotProps={{
              htmlInput: {
                maxLength: MAX_LENGTHS.nombre,
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ mb: 3 }}
          />

          {/* Tipo de Registro (Card Selector) */}
          <FormControl margin="normal" fullWidth sx={{ mb: 2 }}>
            <FormLabel sx={{ fontWeight: 700, mb: 1.5, color: '#1E293B', fontSize: '0.9rem' }}>
              Tipo de Registro
            </FormLabel>
            <Grid container spacing={2}>
              {[
                { value: 'RESIDENTE', label: 'Residente', icon: <HomeIcon sx={{ fontSize: '1.4rem' }} />, activeColor: '#2E7D32' },
                { value: 'VISITANTE', label: 'Visitante', icon: <PersonIcon sx={{ fontSize: '1.4rem' }} />, activeColor: '#1565C0' },
                { value: 'ENTREGA', label: 'Entrega', icon: <LocalShippingIcon sx={{ fontSize: '1.4rem' }} />, activeColor: '#E65100' },
              ].map((item) => {
                const isSelected = form.tipo === item.value
                return (
                  <Grid size={{ xs: 4 }} key={item.value}>
                    <Card
                      onClick={() => handleChange('tipo')({ target: { value: item.value } })}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 2,
                        cursor: 'pointer',
                        bgcolor: isSelected ? `${item.activeColor}10` : '#ffffff',
                        border: isSelected ? `2px solid ${item.activeColor}` : '1px solid #E2E8F0',
                        borderRadius: 3,
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? `0 4px 12px ${item.activeColor}15` : 'none',
                        '&:hover': {
                          borderColor: isSelected ? item.activeColor : '#CBD5E1',
                          transform: 'translateY(-1px)',
                        },
                      }}
                    >
                      <Box sx={{ color: isSelected ? item.activeColor : '#64748B', mb: 0.75, display: 'flex' }}>
                        {item.icon}
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? item.activeColor : '#1E293B',
                          fontSize: '0.85rem',
                        }}
                      >
                        {item.label}
                      </Typography>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          </FormControl>

          {/* Dynamic field: Motivo de la visita (Visitante only) */}
          <Collapse in={form.tipo === 'VISITANTE'} timeout={250}>
            <Box sx={{ mb: 2 }}>
              <TextField
                id="campo-motivo"
                label="Motivo de la visita"
                fullWidth
                margin="normal"
                value={form.motivo}
                onChange={handleChange('motivo')}
                required={form.tipo === 'VISITANTE'}
                error={Boolean(errors.motivo)}
                helperText={buildHelperText('motivo')}
                placeholder="Ej: Visita familiar, Reunión, Técnico de internet"
                slotProps={{
                  htmlInput: {
                    maxLength: MAX_LENGTHS.motivo,
                  },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AssignmentIcon sx={{ color: '#1565C0' }} />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: '#1565C0' },
                  },
                }}
              />
            </Box>
          </Collapse>

          {/* Dynamic field: Residente destinatario (Entrega only) */}
          <Collapse in={form.tipo === 'ENTREGA'} timeout={250}>
            <Box sx={{ mb: 2 }}>
              <TextField
                id="campo-destinatario"
                label="Residente destinatario"
                fullWidth
                margin="normal"
                value={form.destinatario}
                onChange={handleChange('destinatario')}
                required={form.tipo === 'ENTREGA'}
                error={Boolean(errors.destinatario)}
                helperText={buildHelperText('destinatario')}
                placeholder="Ej: Casa 12, Juan Pérez, Depto B-203"
                slotProps={{
                  htmlInput: {
                    maxLength: MAX_LENGTHS.destinatario,
                  },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <HomeWorkIcon sx={{ color: '#E65100' }} />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: '#E65100' },
                  },
                }}
              />
            </Box>
          </Collapse>

          {/* Movimiento (Card Selector) */}
          <FormControl margin="normal" fullWidth sx={{ mb: 3 }}>
            <FormLabel sx={{ fontWeight: 700, mb: 1.5, color: '#1E293B', fontSize: '0.9rem' }}>
              Movimiento
            </FormLabel>
            <Grid container spacing={2}>
              {[
                { value: 'ENTRADA', label: 'Entrada (Ingreso)', icon: <LoginIcon sx={{ fontSize: '1.3rem' }} />, activeColor: '#2E7D32' },
                { value: 'SALIDA', label: 'Salida (Egreso)', icon: <LogoutIcon sx={{ fontSize: '1.3rem' }} />, activeColor: '#C62828' },
              ].map((item) => {
                const isSelected = form.movimiento === item.value
                return (
                  <Grid size={{ xs: 6 }} key={item.value}>
                    <Card
                      onClick={() => handleChange('movimiento')({ target: { value: item.value } })}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 2,
                        cursor: 'pointer',
                        bgcolor: isSelected ? `${item.activeColor}10` : '#ffffff',
                        border: isSelected ? `2px solid ${item.activeColor}` : '1px solid #E2E8F0',
                        borderRadius: 3,
                        gap: 1.5,
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? `0 4px 12px ${item.activeColor}15` : 'none',
                        '&:hover': {
                          borderColor: isSelected ? item.activeColor : '#CBD5E1',
                          transform: 'translateY(-1px)',
                        },
                      }}
                    >
                      <Box sx={{ color: isSelected ? item.activeColor : '#64748B', display: 'flex' }}>
                        {item.icon}
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? item.activeColor : '#1E293B',
                          fontSize: '0.85rem',
                        }}
                      >
                        {item.label}
                      </Typography>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          </FormControl>

          {/* Fecha & Hora */}
          <Box
            sx={{
              display: 'flex',
              gap: 3,
              flexWrap: 'wrap',
              mb: 3,
            }}
          >
            <TextField
              id="campo-fecha"
              label="Fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange('fecha')}
              error={Boolean(errors.fecha)}
              helperText={errors.fecha}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  min: todayISO(),
                  max: todayISO(),
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    </InputAdornment>
                  ),
                },
              }}
              required
              sx={{ flex: '1 1 180px' }}
            />
            <TextField
              id="campo-hora"
              label="Hora"
              type="time"
              value={form.hora}
              onChange={handleChange('hora')}
              onFocus={() => setForm((currentForm) => ({ ...currentForm, hora: nowHHMM() }))}
              error={Boolean(errors.hora)}
              helperText={errors.hora}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  readOnly: true,
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <AccessTimeIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
                    </InputAdornment>
                  ),
                },
              }}
              required
              sx={{ flex: '1 1 140px' }}
            />
          </Box>

          {/* Footer Metadata Info */}
          <Box
            sx={{
              mt: 3,
              mb: 3,
              p: 2,
              bgcolor: '#F8FAFC',
              borderRadius: 3,
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              Responsable de portería: <b>{currentUser.nombre}</b> · Turno: <b>{TURNO_LABELS[currentUser.turno]}</b>
            </Typography>
          </Box>

          {success && (
            <Alert
              severity="success"
              sx={{ mb: 3, borderRadius: 2 }}
              onClose={() => setSuccess(false)}
            >
              Registro guardado y almacenado correctamente.
            </Alert>
          )}

          {Object.keys(errors).length > 0 && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              Completa los campos obligatorios antes de guardar el registro.
            </Alert>
          )}

          {requestError && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {requestError}
            </Alert>
          )}

          <Button
            id="btn-guardar"
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={saving}
            sx={{
              py: 1.6,
              fontSize: '1rem',
              fontWeight: 700,
              backgroundColor: '#1565C0',
              '&:hover': {
                backgroundColor: '#0D47A1',
              },
            }}
          >
            {saving ? 'Guardando...' : 'Guardar Registro'}
          </Button>
        </Box>
      </Paper>
    </>
  )
}
