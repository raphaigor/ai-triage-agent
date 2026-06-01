<script setup>
import { STATUS_OPTIONS, RISK_OPTIONS } from '../../constants/ticket'

defineProps({
  filters: {
    type: Object,
    required: true
  }
})

defineEmits(['update:filters'])
</script>

<template>
  <section class="filters">
    <input
      :value="filters.search"
      placeholder="Buscar cliente..."
      @input="
        $emit('update:filters', {
          ...filters,
          search: $event.target.value
        })
      "
    />

    <select
      :value="filters.status"
      @change="
        $emit('update:filters', {
          ...filters,
          status: $event.target.value
        })
      "
    >
      <option
        v-for="option in STATUS_OPTIONS"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>

    <select
      :value="filters.risk"
      @change="
        $emit('update:filters', {
          ...filters,
          risk: $event.target.value
        })
      "
    >
      <option
        v-for="option in RISK_OPTIONS"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </section>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

.filters input,
.filters select {
  border: 1px solid #334155;
  padding: 12px;
  background: #111c31;
  color: #f8fafc;
}

@media (max-width: 768px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
