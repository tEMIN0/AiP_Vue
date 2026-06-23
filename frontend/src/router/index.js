// Глава 14 - Vue Router
import { createRouter, createWebHistory } from 'vue-router'
import store from '../store'

// Глава 15 - Защита роутов
const requireAuth = (to, from, next) => {
  if (store.getters['user/isAuthenticated']) {
    next()
  } else {
    next('/login')
  }
}

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Main/HomeView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Auth/LoginView.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Auth/RegistrationView.vue')
  },
  {
    path: '/profile/:id',
    name: 'Profile',
    component: () => import('../views/Main/ProfileView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile/edit',
    name: 'EditProfile',
    component: () => import('../views/Main/EditProfileView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/projects',
    name: 'MyProjects',
    component: () => import('../views/Main/MyProjectsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/project/:id',
    name: 'ProjectDetail',
    component: () => import('../views/Main/ProjectView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/project/new',
    name: 'NewProject',
    component: () => import('../views/Main/NewProjectView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/leaderboard',
    name: 'Leaderboard',
    component: () => import('../views/Main/LeaderboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: () => import('../views/Admin/AdminUsersView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/works',
    name: 'AdminWorks',
    component: () => import('../views/Admin/AdminWorksView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Глава 15 - Глобальная защита роутов
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    if (!store.getters['user/isAuthenticated']) {
      next('/login')
    } else if (to.meta.requiresAdmin && store.getters['user/user']?.role !== 'admin') {
      next('/')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
