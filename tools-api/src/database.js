import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, 'data', 'db.json')

export function readDb() {
  if (!fs.existsSync(dbPath)) {
    writeDb({
      tickets: [],
      interactions: []
    })
  }

  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'))

  if (!Array.isArray(db.tickets)) {
    db.tickets = []
  }

  if (!Array.isArray(db.interactions)) {
    db.interactions = []
  }

  return db
}

export function writeDb(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8')
}

export function resetDb() {
  writeDb({
    tickets: [],
    interactions: []
  })
}
