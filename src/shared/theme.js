import { ref, watchEffect } from 'vue'
const KEY = 'homestation.theme'
export const dark = ref((localStorage.getItem(KEY) ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark')
watchEffect(() => { document.documentElement.dataset.theme = dark.value ? 'dark' : 'light' })
export function toggleTheme() {
  dark.value = !dark.value
  localStorage.setItem(KEY, dark.value ? 'dark' : 'light')
}
