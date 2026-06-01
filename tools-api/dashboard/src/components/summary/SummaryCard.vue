<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    default: 0
  },
  variant: {
    type: String,
    default: 'default'
  }
})
</script>

<template>
  <article :class="['summary-card', variant]">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
  </article>
</template>

<style scoped>
.summary-card {
  padding: 20px;
  text-align: center;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: #111c31;
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.28);
}

.summary-card span {
  color: #cbd5e1;
  font-size: 14px;
}

.summary-card strong {
  display: block;
  margin-top: 10px;
  color: #f8fafc;
  font-size: 30px;
}

.warning strong {
  color: #f59e0b;
}

.danger strong {
  color: #ef4444;
}

.success strong {
  color: #22c55e;
}
</style>
