import { Router } from 'express'
import { getLatestInvoice } from '../services/financial-service.js'

export const financialRoutes = Router()

financialRoutes.get('/financial/latest-invoice/:customerId', (req, res) => {
  const invoice = getLatestInvoice(req.params.customerId)

  if (!invoice) {
    return res.status(404).json({
      message: 'Fatura nao encontrada'
    })
  }

  res.json({
    data: {
      ...invoice,
      paymentLink: invoice.paymentUrl || invoice.paymentLink || null
    }
  })
})
