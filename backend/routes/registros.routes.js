const express = require('express')
const {
  getRegistros,
  getRegistroById,
  createRegistro,
} = require('../controllers/registros.controller')

const router = express.Router()

router.get('/', getRegistros)
router.get('/:id', getRegistroById)
router.post('/', createRegistro)

module.exports = router
