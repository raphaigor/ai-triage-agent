<script setup>
import ConversationMessage from './ConversationMessage.vue'

defineProps({
  conversation: {
    type: Object,
    default: null
  }
})
</script>

<template>
  <section class="conversation">
    <h3>Histórico da conversa</h3>

    <div v-if="!conversation?.interactions?.length" class="empty-state">
      Nenhuma interação encontrada.
    </div>

    <ConversationMessage
      v-for="interaction in conversation?.interactions || []"
      :key="interaction.id"
      :interaction="interaction"
    />
  </section>
</template>

<style scoped>
.conversation {
  padding: 20px;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.conversation h3 {
  margin: 0 0 16px;
  color: #f8fafc;
}

.empty-state {
  padding: 20px 0;
  color: #cbd5e1;
}
</style>
