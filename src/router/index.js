import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path:'/',
      name:'TaylorEstimator',
      component:() => import('@/views/TaylorEstimator.vue')
    }
  ],
})

export default router
