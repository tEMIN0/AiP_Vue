// Глава 10 - Vuex Module: Shared
export default {
  namespaced: true,
  
  state: () => ({
    theme: localStorage.getItem('theme') || 'light',
    drawer: true,
    notifications: []
  }),
  
  getters: {
    theme: state => state.theme,
    drawer: state => state.drawer,
    notifications: state => state.notifications
  },
  
  mutations: {
    SET_THEME(state, theme) {
      state.theme = theme
      localStorage.setItem('theme', theme)
    },
    
    SET_DRAWER(state, drawer) {
      state.drawer = drawer
    },
    
    TOGGLE_DRAWER(state) {
      state.drawer = !state.drawer
    },
    
    ADD_NOTIFICATION(state, notification) {
      state.notifications.unshift({
        ...notification,
        id: Date.now(),
        timestamp: new Date()
      })
    },
    
    REMOVE_NOTIFICATION(state, notificationId) {
      state.notifications = state.notifications.filter(n => n.id !== notificationId)
    },
    
    CLEAR_NOTIFICATIONS(state) {
      state.notifications = []
    }
  },
  
  actions: {
    setTheme({ commit }, theme) {
      commit('SET_THEME', theme)
    },
    
    toggleDrawer({ commit }) {
      commit('TOGGLE_DRAWER')
    },
    
    addNotification({ commit }, notification) {
      commit('ADD_NOTIFICATION', notification)
    },
    
    removeNotification({ commit }, notificationId) {
      commit('REMOVE_NOTIFICATION', notificationId)
    },
    
    clearNotifications({ commit }) {
      commit('CLEAR_NOTIFICATIONS')
    }
  }
}
