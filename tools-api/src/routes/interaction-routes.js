import { Router } from 'express'
import { randomUUID } from 'crypto'
import { readDb, writeDb } from '../database.js'

export const interactionRoutes = Router()

interactionRoutes.get('/interactions', (req, res) => {
  const db = readDb()

  res.json({
    total: db.interactions.length,
    interactions: db.interactions
  })
})

interactionRoutes.get('/interactions/:id', (req, res) => {
  const db = readDb()

  const interaction = db.interactions.find((item) => item.id === req.params.id)

  if (!interaction) {
    return res.status(404).json({
      message: 'Interação não encontrada'
    })
  }

  res.json(interaction)
})

interactionRoutes.post('/interactions', (req, res) => {
  const db = readDb()
  const body = req.body || {}
  const decision = body.decision || {}

  const interaction = {
    id: `int_${randomUUID()}`,
    channel: body.channel || 'whatsapp',
    chatId: body.chatId,
    phone: body.phone || body.chatId || null,
    senderName: body.senderName || null,
    customerId: body.customerId || null,
    customerName: body.customerName || body.senderName || null,
    message: body.message || null,
    intent: decision.intent || body.intent || 'geral',
    sentiment: decision.sentiment || body.sentiment || 'neutro',
    urgency: decision.urgency || body.urgency || 'low',
    risk: body.risk || (decision.requiresHuman ? 'high' : 'low'),
    ticketId: body.ticketId || null,
    responseMessage: body.responseMessage || null,
    createdAt: new Date().toISOString()
  }

  db.interactions.push(interaction)
  writeDb(db)

  res.status(201).json({
    data: interaction
  })
})

interactionRoutes.get('/conversations/:chatId', (req, res) => {
  const db = readDb()

  const interactions = db.interactions.filter(
    (interaction) => interaction.chatId === req.params.chatId
  )

  const tickets = db.tickets.filter(
    (ticket) => ticket.chatId === req.params.chatId
  )

  res.json({
    chatId: req.params.chatId,
    totalInteractions: interactions.length,
    totalTickets: tickets.length,
    interactions,
    tickets
  })
})
