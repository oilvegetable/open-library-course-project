<script setup>
import { useResource } from '../use-resource.js'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'

const { data, error, loading, reload } = useResource('/works')
</script>

<template>
  <div class="ol-home">
    <section class="home-welcome" aria-labelledby="welcome-title">
      <p class="home-eyebrow">A world of books, open to everyone</p>
      <h1 id="welcome-title">Welcome to Open Library</h1>
      <p class="home-intro-copy">
        A catalog for every book ever published, maintained by readers like you.
      </p>
    </section>

    <section class="home-feature-grid" aria-label="Explore Open Library">
      <RouterLink :to="{ name: 'search' }" class="home-feature-card feature-card-blue">
        <span class="feature-art art-reading" aria-hidden="true">
          <span class="art-book art-book-one"></span>
          <span class="art-book art-book-two"></span>
          <span class="art-book art-book-three"></span>
        </span>
        <span class="feature-card-copy">
          <strong>Browse the Library</strong>
          <small>Explore the books in our catalog.</small>
          <span class="feature-card-link">Browse books <span aria-hidden="true">→</span></span>
        </span>
      </RouterLink>

      <RouterLink :to="{ name: 'search' }" class="home-feature-card feature-card-yellow">
        <span class="feature-art art-search" aria-hidden="true">
          <span class="art-magnifier"></span>
          <span class="art-page"></span>
        </span>
        <span class="feature-card-copy">
          <strong>Find a Book</strong>
          <small>Search by title, author, or ISBN.</small>
          <span class="feature-card-link">Start searching <span aria-hidden="true">→</span></span>
        </span>
      </RouterLink>

      <RouterLink :to="{ name: 'search' }" class="home-feature-card feature-card-green">
        <span class="feature-art art-author" aria-hidden="true">
          <span class="art-person"></span>
          <span class="art-lines"></span>
        </span>
        <span class="feature-card-copy">
          <strong>Discover Authors</strong>
          <small>Find writers and explore their works.</small>
          <span class="feature-card-link">Explore authors <span aria-hidden="true">→</span></span>
        </span>
      </RouterLink>

      <RouterLink :to="{ name: 'reading-list' }" class="home-feature-card feature-card-pink">
        <span class="feature-art art-lists" aria-hidden="true">
          <span class="art-list-sheet"></span>
          <span class="art-bookmark"></span>
        </span>
        <span class="feature-card-copy">
          <strong>Keep Track of Your Books</strong>
          <small>Organize your reading with My Books.</small>
          <span class="feature-card-link">Open My Books <span aria-hidden="true">→</span></span>
        </span>
      </RouterLink>
    </section>

    <section class="home-featured" aria-labelledby="stacks-title">
      <div class="section-heading home-section-heading">
        <div>
          <p class="section-kicker">Find your next read</p>
          <h2 id="stacks-title">Browse the stacks</h2>
        </div>
        <RouterLink :to="{ name: 'search' }">View all books <span aria-hidden="true">→</span></RouterLink>
      </div>

      <AsyncContent :loading="loading" :error="error" @retry="reload">
        <p v-if="!data.items.length" class="notice">No books are available right now.</p>
        <ul v-else class="book-grid home-book-grid">
          <BookCard v-for="book in data.items" :key="book.id" :book="book" />
        </ul>
      </AsyncContent>
    </section>

    <section class="home-about" aria-labelledby="about-title">
      <div class="home-about-heading">
        <p class="section-kicker">About the project</p>
        <h2 id="about-title">A library made by the people who use it.</h2>
        <p>
          Open Library is an open, editable library catalog. Readers can explore books,
          discover authors, and help build a page for every book ever published.
        </p>
        <RouterLink :to="{ name: 'search' }" class="about-link">Explore the catalog <span aria-hidden="true">→</span></RouterLink>
      </div>
      <div class="home-about-values">
        <article>
          <span class="value-number">01</span>
          <h3>Editable</h3>
          <p>Book records can grow and improve with reader contributions.</p>
        </article>
        <article>
          <span class="value-number">02</span>
          <h3>Open</h3>
          <p>Discover bibliographic information and explore the catalog freely.</p>
        </article>
        <article>
          <span class="value-number">03</span>
          <h3>For everyone</h3>
          <p>A shared place to find, organize, and learn about books.</p>
        </article>
      </div>
    </section>
  </div>
</template>
