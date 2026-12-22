<script setup>
// Ouvre et ferme son unique enfant en animant la hauteur.
const reflow = el => el.offsetHeight
function enter(el) { el.style.height = '0'; reflow(el); el.style.height = `${el.scrollHeight}px` }
function leave(el) { el.style.height = `${el.scrollHeight}px`; reflow(el); el.style.height = '0' }
const reset = el => { el.style.height = '' }
</script>

<template>
  <Transition name="expand" @enter="enter" @after-enter="reset" @leave="leave"><slot /></Transition>
</template>
