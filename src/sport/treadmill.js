// Pilotage Bluetooth FTMS, sans dépendance à l’interface.
const SERVICE = 0x1826, DATA = 0x2acd, CONTROL = 0x2ad9
const wait = ms => new Promise(done => setTimeout(done, ms))
const word = (op, value) => [op, value & 255, (value >> 8) & 255]
let device, control, pending, queue = Promise.resolve()

export const isConnected = () => Boolean(control)

export async function connect({ onSpeed, onDisconnect }) {
  if (!navigator.bluetooth) throw new Error('Web Bluetooth indisponible dans ce navigateur')
  device = await navigator.bluetooth.requestDevice({
    filters: [{ services: [SERVICE] }, { namePrefix: 'domyos' }, { namePrefix: 'Domyos' }],
    optionalServices: [SERVICE]
  })
  device.ongattserverdisconnected = () => { if (control) { control = null; onDisconnect() } }
  for (let attempt = 1; !control; attempt++) {
    try { await subscribe(onSpeed) } catch (error) {
      device.gatt.disconnect()
      if (attempt === 5) throw error
      await wait(1500)
    }
  }
}

async function subscribe(onSpeed) {
  const server = await device.gatt.connect()
  await wait(1000)
  const service = await server.getPrimaryService(SERVICE)
  const data = await service.getCharacteristic(DATA)
  data.addEventListener('characteristicvaluechanged', ({ target: { value } }) => {
    if (!(value.getUint16(0, true) & 1)) onSpeed(value.getUint16(2, true) / 100)
  })
  await data.startNotifications()
  const point = await service.getCharacteristic(CONTROL)
  point.addEventListener('characteristicvaluechanged', ({ target: { value } }) => {
    if (value.getUint8(0) === 0x80 && value.getUint8(1) === pending?.op) pending.done(value.getUint8(2))
  })
  await point.startNotifications()
  control = point
}

// Les commandes sont envoyées une par une, chacune attendant sa réponse.
function send(bytes) {
  const job = queue.then(async () => {
    if (!control) throw new Error('Tapis non connecté')
    let timer
    const reply = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Le tapis ne répond pas')), 4000)
      pending = { op: bytes[0], done: code => code === 1 ? resolve() : reject(new Error('Commande refusée')) }
    })
    reply.catch(() => {})
    try {
      await control.writeValueWithResponse(new Uint8Array(bytes))
      await reply
    } finally { clearTimeout(timer) }
  })
  queue = job.catch(() => {})
  return job
}

export const start = async () => { await send([0]); await send([7]) }
export const pause = () => send([8, 2])
export const stop = () => send([8, 1])
export async function setTarget({ speed, incline }) {
  await send(word(2, Math.round(speed * 100)))
  await send(word(3, Math.round(incline * 10)))
}
