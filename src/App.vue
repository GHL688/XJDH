<template><RouterView /></template>
<script setup lang="ts">
import { onMounted } from 'vue'
onMounted(() => { (window as any).__xjdhMounted = true })
</script>
