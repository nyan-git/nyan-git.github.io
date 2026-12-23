// Les minuteries d’un Worker sont moins ralenties en arrière-plan que celles de la page.
export function startTicker(callback, ms = 500) {
  const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }))
  const worker = new Worker(url)
  worker.onmessage = callback
  return () => { worker.terminate(); URL.revokeObjectURL(url) }
}
