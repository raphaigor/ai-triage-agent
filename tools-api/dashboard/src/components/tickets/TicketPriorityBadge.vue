<script setup>
import { formatPriority } from '../../utils/formatters'

defineProps({
  priority: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <span :class="['priority-badge', priority]">
    {{ formatPriority(priority) }}
  </span>
</template>

<style scoped>
.priority-badge {
  display: inline-flex;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
}

.low {
  background: rgba(34, 197, 94, 0.15);
  color: #4ade80;
}

.medium {
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
}

.high {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
}
</style>
