import express from 'express'
import cors from 'cors'

import { healthRoutes } from './routes/health-routes.js'
import { ticketRoutes } from './routes/ticket-routes.js'
import { interactionRoutes } from './routes/interaction-routes.js'
import { dashboardRoutes } from './routes/dashboard-routes.js'
import { triageRoutes } from './routes/triage-routes.js'
import { customerRoutes } from './routes/customer-routes.js'
import { financialRoutes } from './routes/financial-routes.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use(healthRoutes)
app.use(ticketRoutes)
app.use(interactionRoutes)
app.use(dashboardRoutes)
app.use(triageRoutes)
app.use(customerRoutes)
app.use(financialRoutes)

app.listen(PORT, () => {
  console.log(`AI Triage Tools API running on http://localhost:${PORT}`)
})
