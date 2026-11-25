import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import PlaceholderView from './views/PlaceholderView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/search',
    name: 'search',
    component: PlaceholderView,
    props: { title: '搜索结果' },
  },
  {
    path: '/works/:id',
    name: 'work',
    component: PlaceholderView,
    props: { title: '作品详情' },
  },
  {
    path: '/authors/:id',
    name: 'author',
    component: PlaceholderView,
    props: { title: '作者详情' },
  },
  {
    path: '/reading-list',
    name: 'reading-list',
    component: PlaceholderView,
    props: { title: '阅读清单' },
  },
  {
    path: '/:pathMatch(.*)*',
    component: PlaceholderView,
    props: { title: '找不到页面', message: '请检查链接，或返回首页。' },
  },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
