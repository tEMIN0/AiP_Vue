// Глава 10 - Vuex Module: Subscriptions
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  namespaced: true,
  
  state: () => ({
    following: [],
    followers: [],
    loading: false,
    error: null
  }),
  
  getters: {
    following: state => state.following,
    followers: state => state.followers,
    loading: state => state.loading,
    error: state => state.error,
    isFollowing: state => (authorId) => {
      return state.following.some(f => f.id === authorId)
    }
  },
  
  mutations: {
    SET_FOLLOWING(state, following) {
      state.following = following
    },
    
    SET_FOLLOWERS(state, followers) {
      state.followers = followers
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
    
    ADD_FOLLOWING(state, author) {
      state.following.push(author)
    },
    
    REMOVE_FOLLOWING(state, authorId) {
      state.following = state.following.filter(f => f.id !== authorId)
    }
  },
  
  actions: {
    async fetchFollowing({ commit }, subscriberId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/subscriptions/following/${subscriberId}`)
        commit('SET_FOLLOWING', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch following')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async fetchFollowers({ commit }, authorId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/subscriptions/followers/${authorId}`)
        commit('SET_FOLLOWERS', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch followers')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async subscribe({ commit, dispatch }, authorId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        await axios.post(`${API_URL}/subscriptions`, { authorId })
        
        // Refresh following list
        const userId = localStorage.getItem('userId')
        if (userId) {
          await dispatch('fetchFollowing', userId)
        }
        
        return { success: true }
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to subscribe')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async unsubscribe({ commit, dispatch }, authorId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        await axios.delete(`${API_URL}/subscriptions/${authorId}`)
        commit('REMOVE_FOLLOWING', authorId)
        
        return { success: true }
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to unsubscribe')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    }
  }
}
