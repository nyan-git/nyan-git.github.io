// Seul module qui sait où sont les données : un futur compte en ligne le remplacera.
const KEY = 'homestation.programs'
export const loadPrograms = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}
export const savePrograms = programs => localStorage.setItem(KEY, JSON.stringify(programs))

export function downloadJson(data, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  link.download = filename
  link.click()
}
