<script setup>
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '此功能正在开发。' },
})
</script>

<template>
  <h1>{{ title }}</h1>
  <p>{{ message }}</p>
  <RouterLink :to="{ name: 'home' }">返回目录</RouterLink>
</template>
