import { Router } from 'express'
import { readDb } from '../database.js'

export const dashboardRoutes = Router()

dashboardRoutes.get('/dashboard/summary', (req, res) => {
  const db = readDb()
  const tickets = db.tickets
  const interactions = db.interactions

  res.json({
    totalTickets: tickets.length,
    totalInteractions: interactions.length,
    created: tickets.filter((ticket) => ticket.status === 'created').length,
    inProgress: tickets.filter((ticket) => ticket.status === 'in_progress')
      .length,
    waitingCustomer: tickets.filter(
      (ticket) => ticket.status === 'waiting_customer'
    ).length,
    resolved: tickets.filter((ticket) => ticket.status === 'resolved').length,
    humanIntervention: tickets.filter(
      (ticket) => ticket.status === 'human_intervention'
    ).length,
    cancelled: tickets.filter((ticket) => ticket.status === 'cancelled').length,
    highRisk: tickets.filter((ticket) => ticket.risk === 'high').length,
    mediumRisk: tickets.filter((ticket) => ticket.risk === 'medium').length,
    lowRisk: tickets.filter((ticket) => ticket.risk === 'low').length,
    handoffRequired: tickets.filter((ticket) => ticket.handoffRequired).length
  })
})
