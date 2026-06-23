// Глава 10 - Vuex Module: User
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  namespaced: true,
  
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),
  
  getters: {
    user: state => state.user,
    token: state => state.token,
    isAuthenticated: state => !!state.token,
    loading: state => state.loading,
    error: state => state.error,
    balance: state => state.user?.balance || 0
  },
  
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    
    SET_TOKEN(state, token) {
      state.token = token
      if (token) {
        localStorage.setItem('token', token)
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      } else {
        localStorage.removeItem('token')
        delete axios.defaults.headers.common['Authorization']
      }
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
    
    UPDATE_BALANCE(state, balance) {
      if (state.user) {
        state.user.balance = balance
      }
    }
  },
  
  actions: {
    // Глава 15 - Авторизация
    async login({ commit }, credentials) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.post(`${API_URL}/auth/login`, credentials)
        
        commit('SET_TOKEN', response.data.token)
        commit('SET_USER', response.data.user)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Login failed')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async register({ commit }, userData) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.post(`${API_URL}/auth/register`, userData)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Registration failed')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async logout({ commit }) {
      commit('SET_TOKEN', null)
      commit('SET_USER', null)
    },
    
    async fetchUser({ commit, state }) {
      if (!state.token) return
      
      commit('SET_LOADING', true)
      
      try {
        const response = await axios.get(`${API_URL}/auth/me`)
        commit('SET_USER', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch user')
        commit('SET_TOKEN', null)
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async updateProfile({ commit, state }, formData) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.put(`${API_URL}/users/${state.user.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        await commit('fetchUser')
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Update failed')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    }
  }
}
