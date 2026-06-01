import { Router } from 'express'

export const healthRoutes = Router()

healthRoutes.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ai-triage-tools-api',
    timestamp: new Date().toISOString()
  })
})
