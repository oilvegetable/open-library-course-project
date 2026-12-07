<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'
import { useResource } from '../use-resource.js'

const route = useRoute()
const router = useRouter()
const keyword = ref('')
const sections = {
  subjects: { title: 'Subjects', subtitle: 'Find books by subject', description: 'Explore the catalog using subjects that interest you.', terms: ['Art', 'History', 'Science', 'Fiction', 'Travel', 'Children', 'Biography', 'Technology'] },
  trending: { title: 'Trending', subtitle: 'Discover books', description: 'Browse books from our local catalog. Live popularity rankings are not available in this demo.', terms: ['Fiction', 'Science', 'History', 'Adventure'] },
  explorer: { title: 'Library Explorer', subtitle: 'Explore the shelves', description: 'Start with a book in our collection, or search the catalog by title or author.', terms: ['Novel', 'Poetry', 'Science', 'History'] },
  collections: { title: 'Collections', subtitle: 'Discover collections', description: 'Browse locally available books and explore topics in our catalog.', terms: ['Classic', 'Fiction', 'Education', 'Literature'] },
  'student-library': { title: 'K-12 Student Library', subtitle: 'Books for curious students', description: 'Explore student-friendly topics using the course catalog.', terms: ['Science', 'History', 'Math', 'Stories', 'Nature'] },
  'book-talks': { title: 'Book Talks', subtitle: 'Find your next conversation starter', description: 'Discover books to discuss. Community discussion features are not implemented in this course demo.', terms: ['Novel', 'Mystery', 'History', 'Fiction'] },
}
const section = computed(() => sections[route.params.section] ?? sections.subjects)
const { data, loading, error, reload } = useResource('/works')
function search(value = keyword.value) {
  const q = String(value).trim()
  router.push({ name: 'search', query: q ? { q } : {} })
}
</script>

<template>
  <div class="ol-explore-page">
    <p class="section-kicker">Browse Open Library</p>
    <h1>{{ section.title }}</h1>
    <p class="ol-explore-intro">{{ section.description }}</p>
    <form class="ol-explore-search" role="search" @submit.prevent="search()">
      <label class="sr-only" for="browse-search">Search the catalog</label>
      <input id="browse-search" v-model="keyword" type="search" maxlength="200" placeholder="Search books by title, author, or ISBN">
      <button type="submit" class="button button-primary">Search books</button>
    </form>
    <h2 class="ol-explore-subheading">{{ section.subtitle }}</h2>
    <div class="ol-topic-links" aria-label="Suggested searches">
      <button v-for="term in section.terms" :key="term" type="button" class="ol-topic-button" @click="search(term)">{{ term }}</button>
    </div>
    <div class="section-heading home-section-heading ol-explore-results-head">
      <h2>Books in our catalog</h2>
      <RouterLink :to="{ name: 'search' }">View all books →</RouterLink>
    </div>
    <AsyncContent :loading="loading" :error="error" @retry="reload">
      <ul v-if="data?.items?.length" class="book-grid home-book-grid">
        <BookCard v-for="book in data.items" :key="book.id" :book="book" />
      </ul>
      <p v-else class="notice">No books are currently available. Check the backend and database connection.</p>
    </AsyncContent>
    <p class="ol-explore-footnote">Educational replica: this section uses available local catalog data. Some original Open Library features require additional backend services.</p>
  </div>
</template>
