<script setup>
import { formatDate } from '../../utils/formatters'

defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  lastUpdatedAt: {
    type: [Date, String, null],
    default: null
  }
})

defineEmits(['refresh'])
</script>

<template>
  <header class="dashboard-header">
    <div>
      <p class="eyebrow">AI Triage Agent</p>

      <h1>Dashboard Operacional</h1>

      <p>
        Monitoramento de tickets, interações e decisões geradas pelo agente
        conectado ao WhatsApp via Omni + Genie.
      </p>
    </div>

    <div class="header-actions">
      <span v-if="lastUpdatedAt" class="last-update">
        Última atualização: {{ formatDate(lastUpdatedAt) }}
      </span>

      <button
        class="refresh-button"
        type="button"
        :disabled="loading"
        @click="$emit('refresh')"
      >
        {{ loading ? 'Atualizando...' : 'Atualizar' }}
      </button>
    </div>
  </header>
</template>

<style scoped>
.dashboard-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 28px;
}

.eyebrow {
  margin: 0 0 10px;
  color: #38bdf8;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1,
p {
  margin: 0;
}

h1 {
  color: #f8fafc;
  font-size: 34px;
  line-height: 1.1;
}

.dashboard-header p:last-child {
  max-width: 720px;
  margin-top: 12px;
  color: #cbd5e1;
  font-size: 16px;
  line-height: 1.55;
}

.refresh-button {
  border: 0;
  border-radius: 12px;
  padding: 12px 16px;
  background: #2563eb;
  color: white;
  font-weight: 700;
  cursor: pointer;
}

.header-actions {
  display: grid;
  gap: 8px;
  justify-items: end;
}

.last-update {
  color: #94a3b8;
  font-size: 12px;
}

.refresh-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 760px) {
  .dashboard-header {
    flex-direction: column;
  }
}
</style>
