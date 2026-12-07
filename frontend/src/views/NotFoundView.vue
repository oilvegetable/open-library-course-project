<template>
  <p class="section-kicker">Page not found</p>
  <h1>We couldn't find that page.</h1>
  <p class="description">The address may be incorrect, or the page may have moved.</p>
  <RouterLink class="button button-primary" :to="{ name: 'home' }">Return to Open Library</RouterLink>
</template>
