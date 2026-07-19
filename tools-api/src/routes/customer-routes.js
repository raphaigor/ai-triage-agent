import { Router } from 'express'
import { findCustomer } from '../services/customer-service.js'

export const customerRoutes = Router()

customerRoutes.get('/customers/by-phone/:phone', (req, res) => {
  const customer = findCustomer({
    phone: req.params.phone,
    chatId: req.params.phone,
    senderName: req.query.senderName
  })

  if (!customer) {
    return res.status(404).json({
      message: 'Cliente nao encontrado'
    })
  }

  res.json({
    data: customer
  })
})
