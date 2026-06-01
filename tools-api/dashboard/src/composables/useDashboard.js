import { computed, onMounted, onUnmounted, ref } from 'vue'

import {
  getConversation,
  getSummary,
  getTickets,
  updateTicketStatus
} from '../services/api'

export function useDashboard() {
  const summary = ref(null)
  const tickets = ref([])
  const selectedTicket = ref(null)
  const selectedConversation = ref(null)
  const loading = ref(false)
  const lastUpdatedAt = ref(null)
  const toast = ref(null)

  const filters = ref({
    search: '',
    status: '',
    risk: ''
  })

  let refreshInterval = null

  const sortedTickets = computed(() => {
    return [...tickets.value].sort((a, b) => {
      return (
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
      )
    })
  })

  const filteredTickets = computed(() => {
    return sortedTickets.value.filter((ticket) => {
      const search = filters.value.search.toLowerCase().trim()

      const matchesSearch =
        !search ||
        ticket.customerName?.toLowerCase().includes(search) ||
        ticket.chatId?.toLowerCase().includes(search) ||
        ticket.intent?.toLowerCase().includes(search) ||
        ticket.summary?.toLowerCase().includes(search)

      const matchesStatus =
        !filters.value.status || ticket.status === filters.value.status

      const matchesRisk =
        !filters.value.risk || ticket.risk === filters.value.risk

      return matchesSearch && matchesStatus && matchesRisk
    })
  })

  async function loadDashboard() {
    loading.value = true

    try {
      const [summaryResponse, ticketsResponse] = await Promise.all([
        getSummary(),
        getTickets()
      ])

      summary.value = summaryResponse
      tickets.value = ticketsResponse.tickets || []
      lastUpdatedAt.value = new Date()

      if (selectedTicket.value) {
        const updatedTicket = tickets.value.find(
          (ticket) => ticket.id === selectedTicket.value.id
        )

        if (updatedTicket) {
          selectedTicket.value = updatedTicket
          await loadConversation(updatedTicket)
        }
      }
    } finally {
      loading.value = false
    }
  }

  async function loadConversation(ticket) {
    if (!ticket?.chatId) {
      selectedConversation.value = null
      return
    }

    selectedConversation.value = await getConversation(ticket.chatId)
  }

  async function selectTicket(ticket) {
    selectedTicket.value = ticket
    await loadConversation(ticket)
  }

  function clearSelection() {
    selectedTicket.value = null
    selectedConversation.value = null
  }

  async function changeStatus(ticket, status) {
    await updateTicketStatus(ticket.id, status)
    await loadDashboard()

    showToast('Status do ticket atualizado com sucesso.')
  }

  function startAutoRefresh() {
    refreshInterval = window.setInterval(loadDashboard, 5000)
  }

  function stopAutoRefresh() {
    if (refreshInterval) {
      window.clearInterval(refreshInterval)
      refreshInterval = null
    }
  }

  function showToast(message, type = 'success') {
    toast.value = { message, type }

    window.setTimeout(() => {
      toast.value = null
    }, 30000)
  }

  onMounted(async () => {
    await loadDashboard()
    startAutoRefresh()
  })

  onUnmounted(stopAutoRefresh)

  return {
    summary,
    tickets,
    selectedTicket,
    selectedConversation,
    loading,
    filters,
    sortedTickets,
    filteredTickets,
    lastUpdatedAt,
    toast,
    loadDashboard,
    selectTicket,
    clearSelection,
    changeStatus
  }
}
