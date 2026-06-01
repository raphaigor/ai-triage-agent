import { Router } from 'express'
import { readDb } from '../database.js'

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
