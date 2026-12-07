<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useResource } from '../use-resource.js'

const { data } = useResource('/works')
const topics = [
  { name:'精选', query:'', covers:[15238779,229797,12667665] },
  { name:'Drama', query:'Drama', covers:[6507069,14351077,14627509] },
  { name:'历史', query:'History', covers:[12461562,9273490,6507069] },
  { name:'传记', query:'Biography', covers:[14351077,15238779,12667665] },
  { name:'Thriller', query:'Thriller', covers:[6507069,229797,9273490] },
  { name:'Horror', query:'Horror', covers:[14627509,12461562,14351077] },
  { name:'Sci-Fi', query:'Science Fiction', covers:[12667665,14627509,229797] },
  { name:'Fantasy', query:'Fantasy', covers:[14627509,9273490,15238779] },
  { name:'Mystery', query:'Mystery', covers:[229797,6507069,12461562] },
  { name:'Romance', query:'Romance', covers:[9273490,14351077,12667665] },
]
const active = ref(0)
const scrollers = ref({})
const hoveredCover = ref(null)
const featureTrack = ref(null)
const canScrollFeatureLeft = ref(false)
const canScrollFeatureRight = ref(false)
function updateFeatureArrows() {
  const el = featureTrack.value
  if (!el) return
  canScrollFeatureLeft.value = el.scrollLeft > 2
  canScrollFeatureRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}
function handleFeatureResize() { updateFeatureArrows() }
onMounted(async () => {
  await nextTick()
  updateFeatureArrows()
  window.addEventListener('resize', handleFeatureResize)
})
onUnmounted(() => window.removeEventListener('resize', handleFeatureResize))
const featuredCovers = [15238779,229797,12667665,6507069,14351077,14627509,12461562,9273490]
const popularCovers = [14351077,6507069,14627509,9273490,15238779,229797,12461562,12667665]
const recentCovers = [12461562,12667665,229797,14627509,9273490,6507069,14351077,15238779]
const sections = computed(() => {
  const books = data.value?.items || []
  const curated = (ids, offset = 0) => ids.map((id,i) => ({
    id: `display-${offset}-${i}`, cover: `https://covers.openlibrary.org/b/id/${id}-M.jpg`,
    title: ['Open Library collection','Book discovery','Readers favorite','A classic edition'][i%4],
    isPreview: true,
  }))
  const local = books.map(book => ({...book, cover: book.coverPath || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(book.isbn)}-M.jpg?default=false` : null), isPreview:false }))
  // Published cover thumbnails decorate otherwise sparse demo shelves. They are not fake local database results.
  const row = (ids, off) => [...local.slice(off,off+8), ...curated(ids,off)].slice(0,8)
  return [
    {title:'趋势', books: row(active.value === 0 ? featuredCovers : topics[active.value].covers.concat(popularCovers),0), action:'/browse/trending'},
    {title:'最新动态', books:row(recentCovers,2), action:'/browse/collections'},
    {title:'我们喜爱的图书', books:row(popularCovers,1), action:'/search'},
  ]
})
function scrollShelf(index, dir) { scrollers.value[index]?.scrollBy({left:dir*580,behavior:'smooth'}) }
function scrollFeatures(dir) {
  const el = featureTrack.value
  if (!el) return
  el.scrollBy({ left: dir * 330, behavior: 'smooth' })
}
function coverError(event) { event.target.style.visibility = 'hidden'; event.target.parentElement?.classList.add('preview-missing-cover') }
</script>

<template>
  <div class="replica-home">
    <section class="replica-welcome" aria-labelledby="welcome-title">
      <h1 id="welcome-title">欢迎来到开放图书馆</h1>
      <div class="replica-feature-wrap">
        <div ref="featureTrack" class="replica-feature-track" @scroll.passive="updateFeatureArrows">
          <RouterLink class="replica-feature" to="/search"><span class="feature-drawing">▤<small>⌕</small></span><span><strong>在线阅读免费图书馆书籍</strong><em>通过可控数字借阅提供数百万册图书</em></span></RouterLink>
          <RouterLink class="replica-feature" to="/reading-list"><span class="feature-drawing">▢<small>✓</small></span><span><strong>设置一个年度阅读目标</strong><em>了解如何设置年度阅读目标并追踪您的阅读内容</em></span></RouterLink>
          <RouterLink class="replica-feature" to="/reading-list"><span class="feature-drawing">▥<small>▤</small></span><span><strong>追踪您喜爱的书籍</strong><em>使用清单和阅读日志来整理您的书籍</em></span></RouterLink>
          <RouterLink class="replica-feature" to="/browse/explorer"><span class="feature-drawing">▦<small>⌕</small></span><span><strong>探索虚拟图书馆</strong><em>像在真正的图书馆一样浏览书架</em></span></RouterLink>
          <RouterLink class="replica-feature" to="/search?advanced=1"><span class="feature-drawing">▤<small>⌕</small></span><span><strong>尝试全文搜索</strong><em>搜索您感兴趣的图书及作者</em></span></RouterLink>
          <RouterLink class="replica-feature" to="/browse/collections"><span class="feature-drawing">♧</span><span><strong>参与开放图书馆</strong><em>探索我们的图书馆目录</em></span></RouterLink>
        </div>
        <button v-if="canScrollFeatureLeft" class="feature-prev" type="button" aria-label="向左浏览功能卡片" @click="scrollFeatures(-1)">❮</button>
        <button v-if="canScrollFeatureRight" class="feature-next" type="button" aria-label="向右浏览功能卡片" @click="scrollFeatures(1)">❯</button>
      </div>
    </section>

    <section class="replica-stacks" aria-labelledby="stacks-title">
      <h2 id="stacks-title">浏览书架</h2>
      <div class="replica-topics" role="tablist" aria-label="图书分类">
        <button v-for="(topic,i) in topics" :key="topic.name" class="replica-topic" :class="{'is-active':active===i}" type="button" role="tab" :aria-selected="active===i" @click="active=i">
          <span class="topic-pictures"><img v-for="id in topic.covers" :key="id" :src="`https://covers.openlibrary.org/b/id/${id}-S.jpg`" alt="" loading="lazy" @error="coverError"></span>
          <span class="topic-name">{{topic.name}}</span>
        </button>
      </div>
      <div class="replica-book-panel">
        <div class="panel-title"><h3>{{topics[active].name}}</h3><span>找到书籍　<RouterLink :to="{name:'search',query:topics[active].query?{q:topics[active].query}:{}}">最新动态</RouterLink>　<RouterLink to="/reading-list">我们的喜爱的图书</RouterLink>　<RouterLink to="/browse/trending">经典</RouterLink>　<RouterLink to="/browse/subjects">最受欢迎</RouterLink></span></div>
        <section v-for="(section,i) in sections" :key="section.title" class="replica-book-row">
          <div class="book-row-heading"><h4>{{section.title}}</h4><RouterLink :to="section.action">查看全部 ❯</RouterLink></div>
          <div class="replica-cover-scroller" :ref="el => { if(el) scrollers[i]=el }">
            <div class="replica-cover-list">
              <article class="replica-cover-item" v-for="book in section.books" :key="book.id">
                <RouterLink :to="book.isPreview ? {name:'search'} : {name:'work',params:{id:book.id}}" :aria-label="book.isPreview ? '浏览图书目录' : `查看《${book.title}》详情`" class="replica-cover-link" :title="book.title" @mouseenter="hoveredCover=book.id" @mouseleave="hoveredCover=null" @focus="hoveredCover=book.id" @blur="hoveredCover=null">
                  <img v-if="book.cover" :src="book.cover" :alt="book.isPreview ? 'Open Library book cover preview' : book.title" loading="lazy" @error="coverError">
                  <span v-else class="replica-text-cover">{{book.title}}</span>
                  <span class="replica-hover-bookmark" aria-hidden="true">▮</span>
                </RouterLink>
                <span v-if="hoveredCover===book.id" class="replica-hover-caption" aria-hidden="true">{{book.title}}</span>
                <RouterLink class="replica-borrow" :to="book.isPreview ? '/search' : {name:'work',params:{id:book.id}}">{{i===1?'阅读':'借阅'}}</RouterLink>
              </article>
            </div>
          </div>
          <div class="row-controls"><button type="button" @click="scrollShelf(i,-1)" :aria-label="`向左浏览${section.title}`">‹</button><button type="button" @click="scrollShelf(i,1)" :aria-label="`向右浏览${section.title}`">›</button></div>
        </section>
      </div>
      <p class="replica-catalog-note">封面图片仅供课程演示的视觉展示。真实书籍详情及馆藏操作使用本地数据库；本项目不提供真实借阅服务。</p>
    </section>
    <section class="ol-people"><h2>A library made by the people who use it.</h2><p>A catalog for every book ever published, maintained by readers like you.</p><div class="ol-values"><article><strong>Editable</strong><span>By anyone, like Wikipedia</span></article><article><strong>Public</strong><span>Every record, free to discover</span></article><article><strong>Nonprofit</strong><span>Inspired by the Internet Archive</span></article></div></section>
    <section class="ol-project-info"><h2>About the Project</h2><p>Open Library is an open, editable library catalog, building towards a web page for every book ever published. This is an educational replica using a smaller local catalog and demo-only functionality.</p></section>
  </div>
</template>
