const fcfa = new Intl.NumberFormat('fr-FR')

function pad2(value: number) {
  return String(value).padStart(2, '0')
}

export function datePart(value: string | Date) {
  if (value instanceof Date) {
    return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`
  }

  const date = new Date(value)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayIso() {
  return datePart(new Date())
}

export function addDaysIso(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return datePart(date)
}

export function formatFcfa(value: number) {
  return `${fcfa.format(value)} FCFA`
}

export function formatDate(value: string | Date) {
  const [year, month, day] = datePart(value).split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function toDateInput(value: string | Date) {
  return datePart(value)
}

export function isLate(value: string | Date) {
  return datePart(value) < todayIso()
}

export function displayName(person: { nom: string; prenom?: string | null }) {
  return person.prenom ? `${person.nom} ${person.prenom}` : person.nom
}
