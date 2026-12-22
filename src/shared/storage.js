// Seul module qui sait où sont les données : un futur compte en ligne le remplacera.
export function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
export const save = (key, value) => localStorage.setItem(key, JSON.stringify(value))

export function downloadJson(data, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  link.download = filename
  link.click()
}
