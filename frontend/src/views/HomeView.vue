<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import AsyncContent from '../components/AsyncContent.vue'
import BookCover from '../components/BookCover.vue'
import HomeOverview from '../components/HomeOverview.vue'
import { booksForTopic, catalogShelfPath, catalogTopics, topicLink } from '../catalog-shelves.js'
import { useResource } from '../use-resource.js'

const { data, error, loading, reload } = useResource(catalogShelfPath)
const active = ref('')
const featureTrack = ref(null)
const canScrollFeatureLeft = ref(false)
const canScrollFeatureRight = ref(false)

const features = [
  { icon: '▤', detail: '⌕', title: '浏览图书目录', description: '查看图书、作者和出版版本', to: '/search' },
  { icon: '▢', detail: '✓', title: '管理我的书架', description: '查看想读、正在阅读和已读的书籍', to: '/reading-list' },
  { icon: '▦', detail: '⌕', title: '按主题浏览', description: '从城市、历史或自然等主题找书', to: '/browse/subjects' },
  { icon: '▤', detail: '⌕', title: '按 ISBN 查找', description: '通过 ISBN 定位具体出版版本', to: '/search?field=isbn' },
  { icon: '▥', detail: '▤', title: '按作者找书', description: '查看作者及其收录作品', to: '/search?field=author' },
  { icon: '▧', detail: '⌕', title: '高级搜索', description: '按书名、作者、ISBN 和语言筛选', to: '/search?advanced=1' },
]

const books = computed(() => data.value?.items ?? [])
const topics = computed(() => catalogTopics.map(topic => ({
  ...topic,
  books: booksForTopic(books.value, topic),
})))
const selected = computed(() => topics.value.find(topic => topic.key === active.value) ?? topics.value[0])
const shelves = computed(() => active.value
  ? [selected.value]
  : topics.value.filter(topic => ['', 'city', 'nature'].includes(topic.key)))

function updateFeatureArrows() {
  const element = featureTrack.value
  if (!element) return
  canScrollFeatureLeft.value = element.scrollLeft > 2
  canScrollFeatureRight.value = element.scrollLeft + element.clientWidth < element.scrollWidth - 2
}

function scrollFeatures(direction) {
  featureTrack.value?.scrollBy({ left: direction * 330, behavior: 'smooth' })
}

onMounted(async () => {
  await nextTick()
  updateFeatureArrows()
  window.addEventListener('resize', updateFeatureArrows)
})

onUnmounted(() => window.removeEventListener('resize', updateFeatureArrows))
</script>

<template>
  <div class="replica-home">
    <section class="replica-welcome" aria-labelledby="welcome-title">
      <h1 id="welcome-title">欢迎来到校园阅读目录</h1>
      <div class="replica-feature-wrap">
        <div ref="featureTrack" class="replica-feature-track" @scroll.passive="updateFeatureArrows">
          <RouterLink v-for="feature in features" :key="feature.title" class="replica-feature" :to="feature.to">
            <span class="feature-drawing" aria-hidden="true">{{ feature.icon }}<small>{{ feature.detail }}</small></span>
            <span><strong>{{ feature.title }}</strong><em>{{ feature.description }}</em></span>
          </RouterLink>
        </div>
        <button v-if="canScrollFeatureLeft" class="feature-prev" type="button" aria-label="向左浏览功能卡片" @click="scrollFeatures(-1)">❮</button>
        <button v-if="canScrollFeatureRight" class="feature-next" type="button" aria-label="向右浏览功能卡片" @click="scrollFeatures(1)">❯</button>
      </div>
    </section>

    <section class="replica-stacks" aria-labelledby="stacks-title">
      <h2 id="stacks-title">浏览书架</h2>
      <AsyncContent :loading="loading" :error="error" @retry="reload">
        <div class="replica-topics" role="group" aria-label="按主题筛选书架">
          <button
            v-for="topic in topics"
            :key="topic.key"
            class="replica-topic"
            :class="{ 'is-active': active === topic.key }"
            type="button"
            :aria-pressed="active === topic.key"
            aria-controls="home-shelves"
            @click="active = topic.key"
          >
            <div class="topic-pictures" aria-hidden="true">
              <BookCover v-for="book in topic.books.slice(0, 3)" :key="book.id" :book="book" />
            </div>
            <span class="topic-name">{{ topic.title }}</span>
          </button>
        </div>

        <div id="home-shelves" class="replica-book-panel">
          <div class="panel-title">
            <h3>{{ selected.title }}</h3>
            <span role="status">共 {{ selected.books.length }} 部作品</span>
          </div>
          <p v-if="!selected.books.length" class="notice">这个主题暂时没有收录作品。</p>
          <section v-for="shelf in shelves.filter(item => item.books.length)" :key="shelf.key" class="replica-book-row">
            <div class="book-row-heading">
              <h4>{{ shelf.key ? shelf.title : '精选书目' }}</h4>
              <RouterLink :to="topicLink(shelf)" :aria-label="'查看全部' + shelf.title">查看全部 ❯</RouterLink>
            </div>
            <div class="replica-cover-scroller" tabindex="0" :aria-label="shelf.title + '书架'">
              <ul class="replica-cover-list">
                <li v-for="book in shelf.books.slice(0, 8)" :key="book.id" class="replica-cover-item">
                  <RouterLink :to="{ name: 'work', params: { id: book.id } }" class="replica-cover-link" :aria-label="`查看《${book.title}》详情`" :title="book.title">
                    <BookCover :book="book" />
                  </RouterLink>
                  <RouterLink :to="{ name: 'work', params: { id: book.id } }" class="replica-borrow" :aria-label="`查看《${book.title}》`">查看详情</RouterLink>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </AsyncContent>
    </section>
    <HomeOverview />
  </div>
</template>
