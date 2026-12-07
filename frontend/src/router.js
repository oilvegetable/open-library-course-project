import { createRouter, createWebHistory } from 'vue-router'
import AuthorView from './views/AuthorView.vue'
import HomeView from './views/HomeView.vue'
import ExploreView from './views/ExploreView.vue'
import NotFoundView from './views/NotFoundView.vue'
import ReadingListView from './views/ReadingListView.vue'
import SearchView from './views/SearchView.vue'
import WorkView from './views/WorkView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/search', name: 'search', component: SearchView },
  { path: '/browse/:section', name: 'explore', component: ExploreView, props: true },
  { path: '/works/:id', name: 'work', component: WorkView },
  { path: '/authors/:id', name: 'author', component: AuthorView },
  { path: '/reading-list', name: 'reading-list', component: ReadingListView },
  { path: '/:pathMatch(.*)*', component: NotFoundView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, savedPosition) => {
    if (savedPosition) return savedPosition
    if (to.path !== from.path || (to.name === 'search' && to.fullPath !== from.fullPath)) {
      return { top: 0 }
    }
  },
})
