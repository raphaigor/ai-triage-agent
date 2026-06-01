import { Router } from 'express'
import { readDb, writeDb } from '../database.js'

import { classifyMessage } from '../services/classifier.js'
import { findCustomer } from '../services/customer-service.js'
import { analyzeChurn } from '../services/churn-service.js'
import { getKnowledge } from '../services/knowledge-service.js'
import { getLatestInvoice } from '../services/financial-service.js'
import { buildResponseMessage } from '../services/response-builder.js'
import { createInteraction } from '../services/interaction-service.js'

import {
  createTicket,
  decideTicketStatus,
  getOpenTicketByChatId,
  shouldCreateTicket,
  updateTicketFromInteraction
} from '../services/ticket-service.js'

export const triageRoutes = Router()

triageRoutes.post('/triage/process', (req, res) => {
  const { channel = 'whatsapp', chatId, phone, message, senderName } = req.body

  const effectiveChatId = chatId || phone || 'unknown-chat'
  const effectivePhone = phone || chatId || 'unknown-phone'

  const db = readDb()

  const customer = findCustomer({
    phone: effectivePhone,
    chatId: effectiveChatId,
    senderName
  })

  const classification = classifyMessage(message)

  const churn = analyzeChurn({
    classification,
    customer
  })

  const invoice = ['cobranca', 'segunda_via'].includes(classification.intent)
    ? getLatestInvoice(customer?.id)
    : null

  const knowledge = getKnowledge(classification.intent)

  const existingTicket = getOpenTicketByChatId(db, effectiveChatId)

  if (classification.intent === 'desconhecido' && existingTicket?.intent) {
    classification.intent = existingTicket.intent
    classification.summary = existingTicket.summary
  }

  const nextStatus = decideTicketStatus({
    classification,
    churn,
    existingTicket
  })

  let ticket = existingTicket || null

  if (existingTicket) {
    ticket = updateTicketFromInteraction({
      ticket: existingTicket,
      message,
      classification,
      churn,
      invoice,
      status: nextStatus
    })
  } else if (shouldCreateTicket(classification, churn)) {
    ticket = createTicket({
      channel,
      chatId: effectiveChatId,
      phone: effectivePhone,
      senderName,
      message,
      customer,
      classification,
      churn,
      invoice,
      status: nextStatus
    })

    db.tickets.push(ticket)
  }

  const responseMessage = buildResponseMessage({
    classification,
    customer,
    churn,
    ticket,
    invoice,
    existingTicket
  })

  const interaction = createInteraction({
    channel,
    chatId: effectiveChatId,
    phone: effectivePhone,
    senderName,
    message,
    customer,
    classification,
    churn,
    ticket,
    responseMessage
  })

  db.interactions.push(interaction)

  writeDb(db)

  res.json({
    processed: true,
    customer,
    classification,
    knowledge,
    churn,
    invoice,
    ticket,
    interaction,
    responseMessage
  })
})
