import { Router } from 'express'
import { readDb, writeDb } from '../database.js'
import { ticketStatuses } from '../services/ticket-service.js'

export const ticketRoutes = Router()

ticketRoutes.get('/tickets', (req, res) => {
  const db = readDb()

  res.json({
    total: db.tickets.length,
    tickets: db.tickets
  })
})

ticketRoutes.get('/tickets/:id', (req, res) => {
  const db = readDb()

  const ticket = db.tickets.find((item) => item.id === req.params.id)

  if (!ticket) {
    return res.status(404).json({
      message: 'Ticket não encontrado'
    })
  }

  res.json(ticket)
})

ticketRoutes.patch('/tickets/:id/status', (req, res) => {
  const { status } = req.body

  if (!ticketStatuses.includes(status)) {
    return res.status(400).json({
      message: 'Status inválido',
      allowedStatuses: ticketStatuses
    })
  }

  const db = readDb()

  const ticket = db.tickets.find((item) => item.id === req.params.id)

  if (!ticket) {
    return res.status(404).json({
      message: 'Ticket não encontrado'
    })
  }

  ticket.status = status
  ticket.updatedAt = new Date().toISOString()

  if (status === 'resolved' || status === 'cancelled') {
    ticket.closedAt = new Date().toISOString()
  }

  writeDb(db)

  res.json({
    updated: true,
    ticket
  })
})
