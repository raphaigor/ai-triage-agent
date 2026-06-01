<script setup>
import TicketStatusBadge from './TicketStatusBadge.vue'
import TicketRiskBadge from './TicketRiskBadge.vue'

import { formatDate } from '../../utils/formatters'
import TicketIntentBadge from './TicketIntentBadge.vue'
import TicketPriorityBadge from './TicketPriorityBadge.vue'

defineProps({
  tickets: {
    type: Array,
    default: () => []
  },

  selectedTicketId: {
    type: String,
    default: null
  }
})

defineEmits(['select'])
</script>

<template>
  <section class="panel">
    <div class="panel-header">
      <div>
        <h2>Tickets</h2>
        <p>{{ tickets.length }} atendimento(s)</p>
      </div>
    </div>

    <div v-if="!tickets.length" class="empty-state">
      Nenhum ticket encontrado.
    </div>

    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Intenção</th>
            <th>Status</th>
            <th>Risco</th>
            <th>Prioridade</th>
            <th>Atualizado</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="ticket in tickets"
            :key="ticket.id"
            :class="{ selected: selectedTicketId === ticket.id }"
            @click="$emit('select', ticket)"
          >
            <td>
              <strong>
                {{ ticket.customerName || 'Não identificado' }}
              </strong>

              <small>
                {{ ticket.chatId }}
              </small>
            </td>

            <td>
              <TicketIntentBadge :intent="ticket.intent" />
            </td>

            <td>
              <TicketStatusBadge :status="ticket.status" />
            </td>

            <td>
              <TicketRiskBadge :risk="ticket.risk" />
            </td>

            <td>
              <TicketPriorityBadge :priority="ticket.priority" />
            </td>

            <td>
              {{ formatDate(ticket.updatedAt || ticket.createdAt) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.panel {
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: #111c31;
}

.panel-header {
  padding: 20px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.panel-header h2 {
  color: #f8fafc;
  margin: 0;
}

.panel-header p {
  color: #cbd5e1;
  margin-top: 4px;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

th {
  color: #bfdbfe;
  font-size: 12px;
  text-transform: uppercase;
}

td {
  color: #f8fafc;
}

td small {
  display: block;
  margin-top: 4px;
  color: #94a3b8;
}

tbody tr {
  cursor: pointer;
}

tbody tr:hover,
tbody tr.selected {
  background: #172554;
}

.empty-state {
  padding: 24px;
  color: #cbd5e1;
}
</style>
