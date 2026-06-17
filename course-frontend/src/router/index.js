import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/login',    component: () => import('@/views/auth/Login.vue'),      meta: { public: true } },
  { path: '/register', component: () => import('@/views/auth/Register.vue'),   meta: { public: true } },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    children: [
      { path: '',         redirect: '/courses' },
      { path: 'courses',  component: () => import('@/views/course/CourseList.vue') },
      { path: 'courses/:id', component: () => import('@/views/course/CourseDetail.vue') },
      { path: 'my-courses',  component: () => import('@/views/enrollment/MyCourses.vue') },
      { path: 'admin/courses',    component: () => import('@/views/admin/AdminCourses.vue'),   meta: { admin: true } },
      { path: 'admin/users',      component: () => import('@/views/admin/AdminUsers.vue'),     meta: { admin: true } },
      { path: 'admin/statistics', component: () => import('@/views/admin/AdminStats.vue'),     meta: { admin: true } },
      { path: 'admin/logs',       component: () => import('@/views/admin/AdminLogs.vue'),      meta: { admin: true } },
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/courses' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (!to.meta.public && !token) {
    return next('/login')
  }
  next()
})

export default router
