<script setup>
import TicketStatusBadge from './TicketStatusBadge.vue'
import TicketRiskBadge from './TicketRiskBadge.vue'
import ConversationTimeline from '../conversation/ConversationTimeline.vue'

defineProps({
  ticket: {
    type: Object,
    default: null
  },
  conversation: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'change-status'])

function confirmStatusChange(ticket, status) {
  const messages = {
    in_progress: 'Deseja marcar este ticket como em atendimento?',
    resolved: 'Deseja marcar este ticket como resolvido?',
    human_intervention: 'Deseja encaminhar este ticket para intervenção humana?'
  }

  if (window.confirm(messages[status] || 'Deseja alterar o status?')) {
    emit('change-status', ticket, status)
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="ticket" class="drawer-overlay" @click.self="$emit('close')">
      <aside class="drawer">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Atendimento</p>
            <h2>Detalhes do ticket</h2>
            <span>{{ ticket.id }}</span>
          </div>

          <button class="close-button" type="button" @click="$emit('close')">
            ×
          </button>
        </div>

        <div class="details">
          <div>
            <span>Cliente</span>
            <strong>{{ ticket.customerName || '-' }}</strong>
          </div>

          <div>
            <span>Status atual</span>
            <TicketStatusBadge :status="ticket.status" />
          </div>

          <div>
            <span>Intenção</span>
            <strong>{{ ticket.intent }}</strong>
          </div>

          <div>
            <span>Risco</span>
            <TicketRiskBadge :risk="ticket.risk" />
          </div>

          <div class="full">
            <span>Resumo</span>
            <strong>{{ ticket.summary }}</strong>
          </div>
        </div>

        <section class="status-actions">
          <div class="status-actions-header">
            <h3>Alterar status do ticket</h3>
            <p>Use estas ações para refletir o andamento operacional.</p>
          </div>

          <div class="actions">
            <button
              type="button"
              @click="confirmStatusChange(ticket, 'in_progress')"
            >
              Marcar como em atendimento
            </button>

            <button
              type="button"
              class="success-button"
              @click="confirmStatusChange(ticket, 'resolved')"
            >
              Marcar como resolvido
            </button>

            <button
              type="button"
              class="danger-button"
              @click="confirmStatusChange(ticket, 'human_intervention')"
            >
              Encaminhar para intervenção humana
            </button>
          </div>
        </section>

        <ConversationTimeline :conversation="conversation" />
      </aside>
    </div>
  </Teleport>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  justify-content: flex-end;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(3px);
}

.drawer {
  width: min(560px, 100%);
  height: 100vh;
  overflow-y: auto;
  border-left: 1px solid rgba(148, 163, 184, 0.18);
  background: #0f172a;
  color: #e5e7eb;
  box-shadow: -24px 0 60px rgba(0, 0, 0, 0.42);
}

.panel-header {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 22px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  background: #0f172a;
}

.eyebrow {
  margin: 0 0 8px;
  color: #38bdf8;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.panel-header h2 {
  margin: 0;
  color: #f8fafc;
}

.panel-header span {
  display: block;
  margin-top: 6px;
  color: #94a3b8;
  font-size: 12px;
}

.close-button {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 999px;
  background: #1e293b;
  color: #f8fafc;
  cursor: pointer;
  font-size: 22px;
}

.details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 20px;
}

.details div {
  padding: 14px;
  border-radius: 14px;
  background: #1e293b;
}

.details .full {
  grid-column: 1 / -1;
}

.details span {
  display: block;
  margin-bottom: 8px;
  color: #cbd5e1;
  font-size: 12px;
}

.details strong {
  color: #f8fafc;
  font-size: 14px;
}

.status-actions {
  margin: 0 20px 20px;
  padding: 16px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 16px;
  background: #111c31;
}

.status-actions-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 16px;
}

.status-actions-header p {
  margin: 6px 0 14px;
  color: #cbd5e1;
  font-size: 13px;
}

.actions {
  display: grid;
  gap: 10px;
}

.actions button {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 11px 12px;
  background: #334155;
  color: white;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
}

.actions button:hover {
  background: #475569;
}

.actions .success-button {
  background: #166534;
}

.actions .success-button:hover {
  background: #15803d;
}

.actions .danger-button {
  background: #991b1b;
}

.actions .danger-button:hover {
  background: #b91c1c;
}

@media (max-width: 640px) {
  .drawer {
    width: 100%;
  }

  .details {
    grid-template-columns: 1fr;
  }
}
</style>
