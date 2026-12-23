// Ce qu’il faut activer pour le Bluetooth, selon le navigateur et le système.
export function bluetoothHelp(userAgent, isBrave) {
  if (/iPhone|iPad|Firefox/.test(userAgent)) return { name: 'Ce navigateur', supported: false, flags: [] }
  const linux = /Linux/.test(userAgent) && !/Android/.test(userAgent)
  const edge = /Edg\//.test(userAgent)
  const name = isBrave ? 'Brave' : edge ? 'Edge' : 'Chrome / Chromium'
  const scheme = isBrave ? 'brave' : edge ? 'edge' : 'chrome'
  const flags = []
  if (isBrave) flags.push({ url: 'brave://flags/#brave-web-bluetooth-api', option: 'Web Bluetooth API' })
  if (linux) flags.push({ url: `${scheme}://flags/#enable-experimental-web-platform-features`, option: 'Experimental Web Platform features' })
  return { name, supported: true, flags }
}
