<script setup>
defineProps({
  loading: Boolean,
  error: { type: Object, default: null },
})
defineEmits(['retry'])
</script>

<template>
  <p v-if="loading" class="notice" role="status">正在加载…</p>
  <div v-else-if="error" class="notice notice-error">
    <p role="alert">{{ error.message }}</p>
    <button class="button button-secondary" type="button" @click="$emit('retry')">重试</button>
  </div>
  <slot v-else />
</template>
