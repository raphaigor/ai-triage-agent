import { knowledgeBase } from '../data-mocks/knowledge-base.js'

export function getKnowledge(intent) {
  return (
    knowledgeBase.find((item) => item.intent === intent) ||
    knowledgeBase.find((item) => item.intent === 'desconhecido') ||
    null
  )
}
