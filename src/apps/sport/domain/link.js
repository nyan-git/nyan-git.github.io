// Un programme tient entièrement dans le lien : aucun compte ni serveur nécessaire.
export function encodeProgram(program) {
  const bytes = new TextEncoder().encode(JSON.stringify(program))
  return '#p=' + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_')
}
export function decodeProgram(hash) {
  if (!hash.startsWith('#p=')) return null
  try {
    const binary = atob(hash.slice(3).replaceAll('-', '+').replaceAll('_', '/'))
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, c => c.charCodeAt(0))))
  } catch { return null }
}
