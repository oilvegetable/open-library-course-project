<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
const keyword = ref('')
const authNotice = ref('')
const browseOpen = ref(false)
const languageOpen = ref(false)
const selectedLanguage = ref('中文')
const languageNote = ref('')

const languageOptions = ['العربية', 'Azərbaycanca', 'Čeština', 'Deutsch', 'English', 'Español', 'Français', 'हिंदी', 'Italiano', '日本語', '한국어', 'Português', '中文']
const browseItems = [
  { title: 'Subjects', sub: 'Browse books by topic', to: '/browse/subjects' },
  { title: 'Trending', sub: 'Most popular right now', to: '/browse/trending' },
  { title: 'Library Explorer', sub: 'Browse the virtual shelves', to: '/browse/explorer' },
  { title: 'Lists', sub: 'Reader-curated collections', to: '/reading-list' },
  { title: 'Collections', to: '/browse/collections' },
  { title: 'K-12 Student Library', to: '/browse/student-library' },
  { title: 'Book Talks', to: '/browse/book-talks' },
  { title: 'Advanced Search', to: '/search?advanced=1' },
]

watch(() => route.fullPath, () => {
  browseOpen.value = false
  languageOpen.value = false
})

function searchBooks() {
  const q = keyword.value.trim()
  router.push({ name: 'search', query: q ? { q } : {} })
  browseOpen.value = false
}

function closeMenus(event) {
  if (!event?.target?.closest?.('.ol-browse-wrapper')) browseOpen.value = false
  if (!event?.target?.closest?.('.archive-language-wrapper')) languageOpen.value = false
}

function toggleBrowse() {
  browseOpen.value = !browseOpen.value
  languageOpen.value = false
}

function toggleLanguage() {
  languageOpen.value = !languageOpen.value
  browseOpen.value = false
}

function chooseLanguage(language) {
  selectedLanguage.value = language
  languageOpen.value = false
  languageNote.value = language === '中文'
    ? '已选择中文'
    : `已选择 ${language}。课程演示版的主体内容目前仍以中文显示。`
}
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>

  <div class="archive-strip" @click="closeMenus" @keydown.esc="closeMenus">
    <div class="archive-strip-inner">
      <a class="archive-wordmark" href="https://archive.org/" target="_blank" rel="noreferrer" aria-label="Internet Archive">▥ INTERNET ARCHIVE</a>
      <div class="archive-help-actions">
        <a class="archive-top-link archive-help-link" href="https://archive.org/donate/" target="_blank" rel="noreferrer" aria-label="捐助 Internet Archive">捐助 <b aria-hidden="true">♥</b></a>
        <div class="archive-language-wrapper">
          <button
            class="archive-top-link archive-language-toggle"
            type="button"
            aria-haspopup="true"
            :aria-expanded="languageOpen"
            aria-controls="archive-language-menu"
            @click.stop="toggleLanguage"
          >
            {{ selectedLanguage }}
            <svg class="language-globe-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <circle cx="10" cy="10" r="8.25" />
              <path d="M1.9 10h16.2M3.5 5.7h13M3.5 14.3h13M10 1.75c2.15 2.2 3.2 4.95 3.2 8.25s-1.05 6.05-3.2 8.25M10 1.75C7.85 3.95 6.8 6.7 6.8 10s1.05 6.05 3.2 8.25" />
            </svg>
            <span class="language-caret" aria-hidden="true"></span>
          </button>
          <div v-if="languageOpen" id="archive-language-menu" class="archive-language-menu" @click.stop>
            <p class="language-menu-heading">Change Website Language</p>
            <button
              v-for="language in languageOptions"
              :key="language"
              type="button"
              :class="{ 'is-selected': selectedLanguage === language }"
              @click="chooseLanguage(language)"
            >
              <span>{{ language }}</span>
              <span v-if="selectedLanguage === language" aria-hidden="true">✓</span>
            </button>
            <p class="language-menu-note">课程演示版主体页面目前以中文显示。</p>
          </div>
        </div>
        <span v-if="languageNote" class="language-feedback" role="status">{{ languageNote }}</span>
      </div>
    </div>
  </div>

  <header class="ol-site-header" @keydown.esc="closeMenus" @click="closeMenus">
    <div class="ol-header-primary">
      <div class="ol-header-inner">
        <RouterLink to="/" class="ol-brand" aria-label="Open Library home">
          <span class="replica-open-logo"><span>OPEN</span> LIBRARY</span>
        </RouterLink>

        <nav class="ol-primary-nav" aria-label="Main navigation">
          <RouterLink :to="{ name: 'reading-list' }" class="ol-my-books-link">
            <svg class="nav-book-icon" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M4 3.2h10v11.5H4zM6.5 3.2v11.5M4 6h10" />
            </svg>
            <span>我的书籍</span>
          </RouterLink>
          <div class="ol-browse-wrapper">
            <button class="ol-browse-toggle" type="button" aria-haspopup="true" :aria-expanded="browseOpen" aria-controls="ol-browse-menu" @click.stop="toggleBrowse">
              <svg class="nav-browse-icon" viewBox="0 0 18 18" aria-hidden="true">
                <rect x="2.5" y="2.5" width="5" height="5" rx=".6"/><rect x="10.5" y="2.5" width="5" height="5" rx=".6"/><rect x="2.5" y="10.5" width="5" height="5" rx=".6"/><rect x="10.5" y="10.5" width="5" height="5" rx=".6"/>
              </svg>
              <span>浏览</span><span class="ol-chevron" aria-hidden="true">⌄</span>
            </button>
            <div v-if="browseOpen" id="ol-browse-menu" class="ol-browse-menu">
              <RouterLink v-for="item in browseItems" :key="item.title" :to="item.to" class="ol-menu-item" @click="browseOpen = false">
                <strong>{{ item.title }}</strong><small v-if="item.sub">{{ item.sub }}</small>
              </RouterLink>
            </div>
          </div>
        </nav>

        <form class="ol-header-search" role="search" @submit.prevent="searchBooks">
          <label class="sr-only" for="global-search">Search Open Library</label>
          <input id="global-search" v-model="keyword" type="search" maxlength="200" placeholder="搜索">
          <button type="submit" aria-label="Search books"><span aria-hidden="true">⌕</span></button>
        </form>

        <div class="ol-account-actions">
          <button type="button" class="login-link" @click="authNotice = '登录'">登录</button>
          <button type="button" class="signup-button" @click="authNotice = '注册'">注册</button>
        </div>
        <button class="ol-hamburger" type="button" aria-label="展开浏览菜单" :aria-expanded="browseOpen" @click.stop="toggleBrowse">☰</button>
      </div>
    </div>
  </header>

  <main id="main" class="page" tabindex="-1"><RouterView /></main>

  <footer class="ol-site-footer">
    <div class="ol-footer-inner">
      <section><h2>Open Library</h2><a href="https://openlibrary.org/about/vision" target="_blank" rel="noreferrer">Vision</a><a href="https://openlibrary.org/volunteer" target="_blank" rel="noreferrer">Volunteer</a><a href="https://blog.openlibrary.org/" target="_blank" rel="noreferrer">Blog</a></section>
      <section><h2>Discover</h2><RouterLink to="/">Home</RouterLink><RouterLink to="/search">Books</RouterLink><RouterLink to="/browse/subjects">Subjects</RouterLink><RouterLink to="/browse/collections">Collections</RouterLink><RouterLink to="/search?advanced=1">Advanced Search</RouterLink></section>
      <section><h2>Develop</h2><a href="https://openlibrary.org/developers" target="_blank" rel="noreferrer">Developer Center</a><a href="https://openlibrary.org/developers/api" target="_blank" rel="noreferrer">API Documentation</a><a href="https://openlibrary.org/developers/dumps" target="_blank" rel="noreferrer">Bulk Data Dumps</a></section>
      <section><h2>Help</h2><a href="https://openlibrary.org/help" target="_blank" rel="noreferrer">Help Center</a><a href="https://openlibrary.org/contact" target="_blank" rel="noreferrer">Contact Us</a><a href="https://openlibrary.org/help/faq" target="_blank" rel="noreferrer">FAQ</a></section>
      <section><h2>Change Website Language</h2><span>English</span><span>中文</span><span>Español</span><span>Français</span></section>
    </div>
    <div class="ol-footer-bottom"><span>Open Library-inspired course replica · IEMS5731 educational demonstration</span><span>Not the official Open Library website · Demo data only</span></div>
  </footer>

  <div v-if="authNotice" class="ol-modal-backdrop" @click.self="authNotice = ''">
    <section class="ol-auth-notice" role="dialog" aria-modal="true" aria-labelledby="auth-notice-title">
      <button class="ol-modal-close" type="button" aria-label="Close" @click="authNotice = ''">×</button>
      <h2 id="auth-notice-title">{{ authNotice }}</h2>
      <p>本课程演示尚未启用真实账号注册和身份验证，不会收集真实密码。阅读清单使用本地演示数据。</p>
      <RouterLink class="button button-primary" to="/reading-list" @click="authNotice = ''">查看我的书籍</RouterLink>
    </section>
  </div>
</template>
