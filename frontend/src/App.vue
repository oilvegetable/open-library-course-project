<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const keyword = ref('')
const authNotice = ref('')

function searchBooks() {
  const q = keyword.value.trim()
  router.push({
    name: 'search',
    query: q ? { q } : {},
  })
}

function showAuthNotice(action) {
  authNotice.value = action
}
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="ol-site-header">
    <div class="ol-header-primary">
      <div class="ol-header-inner">
        <RouterLink to="/" class="ol-brand" aria-label="Open Library home">
          <img
            class="ol-brand-mark"
            src="https://openlibrary.org/static/images/pantheon.png?v=6a219981eade8cbd01cd10bb2123307c"
            alt=""
          >
          <span>Open Library</span>
        </RouterLink>

        <nav class="ol-primary-nav" aria-label="Main navigation">
          <RouterLink :to="{ name: 'search' }">Browse</RouterLink>
          <RouterLink :to="{ name: 'reading-list' }">My Books</RouterLink>
        </nav>

        <form class="ol-header-search" role="search" @submit.prevent="searchBooks">
          <label class="sr-only" for="global-search">Search Open Library</label>
          <input
            id="global-search"
            v-model="keyword"
            type="search"
            maxlength="200"
            placeholder="Search by title, author, or ISBN"
          >
          <button type="submit" aria-label="Search">Search</button>
        </form>

        <div class="ol-account-actions">
          <button type="button" class="login-link" @click="showAuthNotice('Log in')">Log In</button>
          <button type="button" class="signup-button" @click="showAuthNotice('Sign up')">Sign Up</button>
        </div>
      </div>
    </div>

    <div class="ol-secondary-bar">
      <nav class="ol-secondary-inner" aria-label="Browse navigation">
        <span class="ol-secondary-label">Browse</span>
        <RouterLink :to="{ name: 'search' }">Subjects</RouterLink>
        <RouterLink :to="{ name: 'search' }">Trending</RouterLink>
        <RouterLink :to="{ name: 'search' }">Library Explorer</RouterLink>
        <RouterLink :to="{ name: 'reading-list' }">Lists</RouterLink>
        <RouterLink :to="{ name: 'search' }">Collections</RouterLink>
        <RouterLink :to="{ name: 'search' }">K-12 Student Library</RouterLink>
        <RouterLink :to="{ name: 'search' }">Book Talks</RouterLink>
        <RouterLink :to="{ name: 'search' }">Advanced Search</RouterLink>
      </nav>
    </div>
  </header>

  <main id="main" class="page" tabindex="-1">
    <RouterView />
  </main>

  <footer class="ol-site-footer">
    <div class="ol-footer-inner">
      <section class="ol-footer-about">
        <RouterLink to="/" class="ol-footer-brand">Open Library</RouterLink>
        <p>
          Open Library is an open, editable library catalog, building towards a web page
          for every book ever published.
        </p>
      </section>

      <section>
        <h2>Discover</h2>
        <RouterLink :to="{ name: 'home' }">Home</RouterLink>
        <RouterLink :to="{ name: 'search' }">Books</RouterLink>
        <RouterLink :to="{ name: 'reading-list' }">My Books</RouterLink>
      </section>

      <section>
        <h2>Explore</h2>
        <RouterLink :to="{ name: 'search' }">Authors</RouterLink>
        <RouterLink :to="{ name: 'search' }">Subjects</RouterLink>
        <RouterLink :to="{ name: 'search' }">Advanced Search</RouterLink>
      </section>

      <section>
        <h2>Project</h2>
        <a href="https://openlibrary.org/developers" target="_blank" rel="noreferrer">Developer Center</a>
        <a href="https://openlibrary.org/help" target="_blank" rel="noreferrer">Help &amp; Support</a>
        <a href="https://openlibrary.org" target="_blank" rel="noreferrer">Official Open Library</a>
      </section>
    </div>
    <div class="ol-footer-bottom">
      <span>Open Library course replica · IEMS5731 educational demonstration</span>
      <span>Not the official Open Library website</span>
    </div>
  </footer>

  <div v-if="authNotice" class="ol-modal-backdrop" @click.self="authNotice = ''">
    <section class="ol-auth-notice" role="dialog" aria-modal="true" aria-labelledby="auth-notice-title">
      <button class="ol-modal-close" type="button" aria-label="Close" @click="authNotice = ''">×</button>
      <h2 id="auth-notice-title">{{ authNotice }}</h2>
      <p>
        Account registration and authentication are not enabled in this course demonstration.
        The reading list uses a shared local demo reader, so no real passwords or personal
        account details are collected.
      </p>
      <RouterLink class="button button-primary" :to="{ name: 'reading-list' }" @click="authNotice = ''">
        View My Books
      </RouterLink>
    </section>
  </div>
</template>
