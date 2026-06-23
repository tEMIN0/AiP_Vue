// Глава 10 - Vuex Store
import { createStore } from 'vuex'
import user from './user'
import projects from './projects'
import shared from './shared'
import subscriptions from './subscriptions'
import admin from './admin'

export default createStore({
  modules: {
    user,
    projects,
    shared,
    subscriptions,
    admin
  }
})
