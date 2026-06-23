import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: () => import('../views/LoginView.vue') },
  {
    path: '/unidade',
    component: () => import('../views/unidade/DashboardView.vue'),
    meta: { role: 'unidade' },
  },
  {
    path: '/avaliador',
    component: () => import('../views/avaliador/DashboardView.vue'),
    meta: { role: 'avaliador' },
  },
  {
    path: '/camara',
    component: () => import('../views/camara/DashboardView.vue'),
    meta: { role: 'camara' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (to.path !== '/login' && !auth.isLoggedIn) {
    next('/login')
  } else if (to.meta.role && auth.userRole !== to.meta.role) {
    next('/login')
  } else {
    next()
  }
})

export default router