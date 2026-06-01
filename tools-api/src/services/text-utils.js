export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function extractDigits(value) {
  return String(value || '').replace(/\D/g, '')
}
