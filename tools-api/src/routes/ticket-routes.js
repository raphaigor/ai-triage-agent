import { Router } from 'express'
import { randomUUID } from 'crypto'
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

ticketRoutes.post('/tickets', (req, res) => {
  const db = readDb()
  const now = new Date().toISOString()
  const body = req.body || {}

  const ticket = {
    id: `tic_${randomUUID()}`,
    status: body.status || 'created',
    createdAt: now,
    updatedAt: null,
    closedAt: null,
    channel: body.channel || 'whatsapp',
    chatId: body.chatId,
    customerId: body.customerId || null,
    customerName: body.customerName || body.senderName || null,
    customerPhone: body.phone || body.chatId || null,
    intent: body.intent || 'geral',
    sentiment: body.sentiment || 'neutro',
    urgency: body.urgency || 'low',
    priority: body.priority || body.urgency || 'low',
    risk: body.risk || (body.requiresHuman ? 'high' : 'low'),
    handoffRequired: Boolean(body.requiresHuman),
    summary: body.summary || body.message || null,
    originalMessage: body.message || null,
    invoiceId: body.invoiceId || null,
    source: 'agno-agent-api',
    interactionsCount: 0
  }

  db.tickets.push(ticket)
  writeDb(db)

  res.status(201).json({
    data: ticket
  })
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
