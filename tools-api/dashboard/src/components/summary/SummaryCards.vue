<script setup>
import SummaryCard from './SummaryCard.vue'

defineProps({
  summary: {
    type: Object,
    default: null
  }
})
</script>

<template>
  <section class="summary-cards" v-if="summary">
    <SummaryCard label="Total de tickets" :value="summary.totalTickets" />

    <SummaryCard label="Interações" :value="summary.totalInteractions" />

    <SummaryCard
      label="Intervenção humana"
      :value="summary.humanIntervention"
      variant="warning"
    />

    <SummaryCard
      label="Risco alto"
      :value="summary.highRisk"
      variant="danger"
    />

    <SummaryCard
      label="Resolvidos"
      :value="summary.resolved"
      variant="success"
    />
  </section>
</template>

<style scoped>
.summary-cards {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

@media (max-width: 1100px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .summary-cards {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
