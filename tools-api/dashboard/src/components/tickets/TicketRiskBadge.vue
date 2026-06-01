<script setup>
import { computed } from 'vue'
import { formatRisk } from '../../utils/formatters'

const props = defineProps({
  risk: {
    type: String,
    default: ''
  }
})

const riskClass = computed(() => props.risk || 'unknown')
</script>

<template>
  <span :class="['risk-badge', riskClass]">
    {{ formatRisk(risk) }}
  </span>
</template>

<style scoped>
.risk-badge {
  display: inline-flex;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 800;
}

.low {
  background: rgba(34, 197, 94, 0.18);
  color: #4ade80;
}

.medium {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
}

.high {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.unknown {
  background: #243556;
  color: #f8fafc;
}
</style>
