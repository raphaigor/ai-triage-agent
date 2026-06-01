<script setup>
import DashboardHeader from './components/layout/DashboardHeader.vue'
import DashboardShell from './components/layout/DashboardShell.vue'
import SummaryCards from './components/summary/SummaryCards.vue'
import TicketDetailsDrawer from './components/tickets/TicketDetailsDrawer.vue'
import TicketFilters from './components/tickets/TicketFilters.vue'
import TicketsTable from './components/tickets/TicketsTable.vue'

import { useDashboard } from './composables/useDashboard'

const {
  summary,
  selectedTicket,
  selectedConversation,
  loading,
  filters,
  filteredTickets,
  lastUpdatedAt,
  toast,
  loadDashboard,
  selectTicket,
  clearSelection,
  changeStatus
} = useDashboard()

console.log('dashboard state', {
  toast,
  lastUpdatedAt
})
</script>

<template>
  <DashboardShell
    ><DashboardHeader
      :loading="loading"
      :last-updated-at="lastUpdatedAt"
      @refresh="loadDashboard"
    />

    <SummaryCards :summary="summary" />

    <TicketFilters v-model:filters="filters" />

    <section class="dashboard-grid">
      <TicketsTable
        :tickets="filteredTickets"
        :selected-ticket-id="selectedTicket?.id"
        :loading="loading"
        @select="selectTicket"
      />

      <TicketDetailsDrawer
        :ticket="selectedTicket"
        :conversation="selectedConversation"
        @close="clearSelection"
        @change-status="changeStatus"
      />
    </section>
  </DashboardShell>

  <div v-if="toast" :class="['toast', toast.type]">
    {{ toast.message }}
  </div>
</template>

<style>
body {
  margin: 0;
  background: #0b1120;
}

* {
  box-sizing: border-box;
}

.dashboard-grid {
  display: block;
}

.toast {
  position: fixed;
  left: 24px;
  bottom: 24px;

  z-index: 999;

  min-width: 280px;
  max-width: 420px;

  padding: 14px 18px;

  border-radius: 14px;

  background: #166534;
  color: #fff;

  font-weight: 600;

  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);

  animation: toast-in 0.25s ease;
}

.toast.error {
  background: #991b1b;
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translateY(16px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1100px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>
