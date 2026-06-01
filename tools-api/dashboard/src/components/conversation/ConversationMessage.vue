<script setup>
import { formatDate } from '../../utils/formatters'

defineProps({
  interaction: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <article class="message-card">
    <div class="message-meta">
      <strong>{{
        interaction.senderName || interaction.customerName || 'Cliente'
      }}</strong>
      <span>{{ formatDate(interaction.createdAt) }}</span>
    </div>

    <div class="message customer">
      <span>Cliente</span>
      <p>{{ interaction.message }}</p>
    </div>

    <div class="message agent">
      <span>IA</span>
      <p>{{ interaction.responseMessage }}</p>
    </div>
  </article>
</template>

<style scoped>
.message-card {
  display: grid;
  gap: 10px;
  margin-bottom: 14px;
}

.message-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #cbd5e1;
  font-size: 12px;
}

.message {
  max-width: 92%;
  padding: 12px 14px;
  border-radius: 14px;
  color: #f8fafc;
  line-height: 1.45;
}

.message span {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.72;
}

.message p {
  margin: 0;
}

.customer {
  justify-self: start;
  background: rgba(37, 99, 235, 0.22);
  border-left: 4px solid #3b82f6;
}

.agent {
  justify-self: end;
  background: rgba(34, 197, 94, 0.18);
  border-right: 4px solid #22c55e;
}
</style>
