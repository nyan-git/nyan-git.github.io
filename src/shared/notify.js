import { ref } from 'vue'
export const notice = ref('')
let timer
export function notify(message) {
  notice.value = message
  clearTimeout(timer)
  timer = setTimeout(() => { notice.value = '' }, 3000)
}
