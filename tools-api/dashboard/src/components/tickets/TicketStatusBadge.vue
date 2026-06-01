<script setup>
import { computed } from 'vue'
import { formatStatus } from '../../utils/formatters'

const props = defineProps({
  status: {
    type: String,
    default: ''
  }
})

const statusClass = computed(() => props.status || 'unknown')
</script>

<template>
  <span :class="['status-badge', statusClass]">
    {{ formatStatus(status) }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 800;
  background: #243556;
  color: #f8fafc;
}

.created {
  background: rgba(59, 130, 246, 0.22);
  color: #93c5fd;
}

.in_progress {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

.waiting_customer {
  background: rgba(168, 85, 247, 0.2);
  color: #d8b4fe;
}

.resolved {
  background: rgba(34, 197, 94, 0.18);
  color: #4ade80;
}

.human_intervention {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.cancelled {
  background: rgba(100, 116, 139, 0.24);
  color: #cbd5e1;
}
</style>
