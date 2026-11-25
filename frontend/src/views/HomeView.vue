<script setup>
import { onMounted, ref } from 'vue'
import { fetchJson } from '../api.js'

const books = ref([])
const loading = ref(true)
const error = ref('')

async function loadBooks() {
  loading.value = true
  error.value = ''

  try {
    const data = await fetchJson('/works')
    books.value = data.items
  } catch {
    error.value = '暂时无法加载目录，请稍后重试。'
  } finally {
    loading.value = false
  }
}

onMounted(loadBooks)
</script>

<template>
  <h1>图书目录</h1>
  <p v-if="loading" role="status">正在读取书目…</p>
  <div v-else-if="error">
    <p role="alert">{{ error }}</p>
    <button type="button" @click="loadBooks">重试</button>
  </div>
  <p v-else-if="books.length === 0">目录暂无书目。</p>
  <ul v-else class="book-list">
    <li v-for="book in books" :key="book.id" class="book-card">
      <h2>{{ book.title }}</h2>
      <p v-if="book.description">{{ book.description }}</p>
    </li>
  </ul>
</template>
