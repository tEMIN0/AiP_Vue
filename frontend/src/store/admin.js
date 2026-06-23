// Глава 10 - Vuex Module: Admin
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  namespaced: true,
  
  state: () => ({
    users: [],
    projects: [],
    loading: false,
    error: null
  }),
  
  getters: {
    users: state => state.users,
    projects: state => state.projects,
    loading: state => state.loading,
    error: state => state.error
  },
  
  mutations: {
    SET_USERS(state, users) {
      state.users = users
    },
    
    SET_PROJECTS(state, projects) {
      state.projects = projects
    },
    
    SET_LOADING(state, loading) {
      state.loading = loading
    },
    
    SET_ERROR(state, error) {
      state.error = error
    },
    
    CLEAR_ERROR(state) {
      state.error = null
    },
    
    UPDATE_USER(state, updatedUser) {
      const index = state.users.findIndex(u => u.id === updatedUser.id)
      if (index !== -1) {
        state.users[index] = updatedUser
      }
    },
    
    UPDATE_PROJECT_STATUS(state, { projectId, status }) {
      const index = state.projects.findIndex(p => p.id === projectId)
      if (index !== -1) {
        state.projects[index].status = status
      }
    }
  },
  
  actions: {
    async fetchUsers({ commit }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/admin/users`)
        commit('SET_USERS', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch users')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async fetchProjects({ commit }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/admin/projects`)
        commit('SET_PROJECTS', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch projects')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async updateUser({ commit }, { userId, data }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.put(`${API_URL}/admin/users/${userId}`, data)
        commit('UPDATE_USER', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to update user')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async updateProjectStatus({ commit }, { projectId, status }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        await axios.put(`${API_URL}/admin/projects/${projectId}/status`, { status })
        commit('UPDATE_PROJECT_STATUS', { projectId, status })
        
        return { success: true }
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to update project status')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    }
  }
}
