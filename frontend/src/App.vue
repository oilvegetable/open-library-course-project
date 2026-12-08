<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
const keyword = ref('')
const authNotice = ref('')
const browseOpen = ref(false)
const languageOpen = ref(false)

const browseItems = [
  { title: '图书主题', sub: '按主题浏览馆藏', to: '/browse/subjects' },
  { title: '精选书目', to: '/browse/trending' },
  { title: '浏览书架', to: '/browse/explorer' },
  { title: '我的书籍', sub: '查看阅读清单', to: '/reading-list' },
  { title: '高级搜索', to: '/search?advanced=1' },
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

</script>

<template>
  <a class="skip-link" href="#main">跳到主要内容</a>

  <div class="archive-strip" @click="closeMenus" @keydown.esc="closeMenus">
    <div class="archive-strip-inner">
      <a class="archive-wordmark" href="https://archive.org/" target="_blank" rel="noreferrer">▥ 互联网档案馆</a>
      <div class="archive-help-actions">
        <a class="archive-top-link archive-help-link" href="https://archive.org/donate/" target="_blank" rel="noreferrer" aria-label="捐助互联网档案馆">捐助 <b aria-hidden="true">♥</b></a>
        <div class="archive-language-wrapper">
          <button
            class="archive-top-link archive-language-toggle"
            type="button"
            aria-haspopup="true"
            :aria-expanded="languageOpen"
            aria-controls="archive-language-menu"
            @click.stop="toggleLanguage"
          >
            中文
            <svg class="language-globe-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <circle cx="10" cy="10" r="8.25" />
              <path d="M1.9 10h16.2M3.5 5.7h13M3.5 14.3h13M10 1.75c2.15 2.2 3.2 4.95 3.2 8.25s-1.05 6.05-3.2 8.25M10 1.75C7.85 3.95 6.8 6.7 6.8 10s1.05 6.05 3.2 8.25" />
            </svg>
            <span class="language-caret" aria-hidden="true"></span>
          </button>
          <div v-if="languageOpen" id="archive-language-menu" class="archive-language-menu" @click.stop>
            <p class="language-menu-heading">网站语言</p>
            <button type="button" class="is-selected" @click="languageOpen = false">
              <span>简体中文</span>
              <span aria-hidden="true">✓</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <header class="ol-site-header" @keydown.esc="closeMenus" @click="closeMenus">
    <div class="ol-header-primary">
      <div class="ol-header-inner">
        <RouterLink to="/" class="ol-brand" aria-label="校园阅读目录首页">
          <span class="replica-open-logo"><span>校园</span> 阅读目录</span>
        </RouterLink>

        <nav class="ol-primary-nav" aria-label="主要导航">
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
          <label class="sr-only" for="global-search">搜索图书目录</label>
          <input id="global-search" v-model="keyword" type="search" maxlength="200" placeholder="搜索">
          <button type="submit" aria-label="搜索图书"><span aria-hidden="true">⌕</span></button>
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
      <section><h2>开放图书馆原站</h2><a href="https://openlibrary.org/" target="_blank" rel="noreferrer">官网首页</a><a href="https://openlibrary.org/about/vision" target="_blank" rel="noreferrer">项目愿景</a></section>
      <section><h2>发现</h2><RouterLink to="/">首页</RouterLink><RouterLink to="/search">图书目录</RouterLink><RouterLink to="/browse/subjects">图书主题</RouterLink><RouterLink to="/browse/collections">馆藏专题</RouterLink><RouterLink to="/search?advanced=1">高级搜索</RouterLink></section>
      <section><h2>开发资料</h2><a href="https://openlibrary.org/developers" target="_blank" rel="noreferrer">原站开发者中心</a><a href="https://openlibrary.org/developers/api" target="_blank" rel="noreferrer">原站 API 文档</a></section>
      <section><h2>阅读管理</h2><RouterLink to="/reading-list">我的书籍</RouterLink><a href="https://openlibrary.org/help/faq/reading-log" target="_blank" rel="noreferrer">原站阅读日志指南</a></section>
      <section><h2>网站语言</h2><span>简体中文</span></section>
    </div>
    <div class="ol-footer-bottom">IEMS5731 课程项目</div>
  </footer>

  <div v-if="authNotice" class="ol-modal-backdrop" @click.self="authNotice = ''">
    <section class="ol-auth-notice" role="dialog" aria-modal="true" aria-labelledby="auth-notice-title">
      <button class="ol-modal-close" type="button" aria-label="关闭" @click="authNotice = ''">×</button>
      <h2 id="auth-notice-title">{{ authNotice }}</h2>
      <p>当前使用演示读者。</p>
      <RouterLink class="button button-primary" to="/reading-list" @click="authNotice = ''">查看我的书籍</RouterLink>
    </section>
  </div>
</template>
