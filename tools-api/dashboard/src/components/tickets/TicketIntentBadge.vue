<script setup>
import { computed } from 'vue'
import { formatIntent } from '../../utils/formatters'

const props = defineProps({
  intent: {
    type: String,
    default: ''
  }
})

const badgeClass = computed(() => props.intent)
</script>

<template>
  <span :class="['intent-badge', badgeClass]">
    {{ formatIntent(intent) }}
  </span>
</template>

<style scoped>
.intent-badge {
  display: inline-flex;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
}

.cancelamento {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}

.suporte_tecnico,
.indisponibilidade {
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
}

.cobranca,
.segunda_via {
  background: rgba(59, 130, 246, 0.15);
  color: #93c5fd;
}

.comercial {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.desconhecido {
  background: #243556;
  color: white;
}
</style>
