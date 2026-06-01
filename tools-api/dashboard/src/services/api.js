const API_URL = 'http://localhost:3001'

export async function getSummary() {
  const response = await fetch(`${API_URL}/dashboard/summary`)
  return response.json()
}

export async function getTickets() {
  const response = await fetch(`${API_URL}/tickets`)
  return response.json()
}

export async function getInteractions() {
  const response = await fetch(`${API_URL}/interactions`)
  return response.json()
}

export async function getConversation(chatId) {
  const response = await fetch(`${API_URL}/conversations/${chatId}`)
  return response.json()
}

export async function updateTicketStatus(ticketId, status) {
  const response = await fetch(`${API_URL}/tickets/${ticketId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status })
  })

  return response.json()
}
