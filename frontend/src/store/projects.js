// Глава 10 - Vuex Module: Projects
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  namespaced: true,
  
  state: () => ({
    projects: [],
    currentProject: null,
    loading: false,
    error: null,
    pagination: {
      page: 1,
      totalPages: 1,
      total: 0
    }
  }),
  
  getters: {
    projects: state => state.projects,
    currentProject: state => state.currentProject,
    loading: state => state.loading,
    error: state => state.error,
    pagination: state => state.pagination
  },
  
  mutations: {
    SET_PROJECTS(state, { projects, pagination }) {
      state.projects = projects
      state.pagination = pagination
    },
    
    SET_CURRENT_PROJECT(state, project) {
      state.currentProject = project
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
    
    ADD_PROJECT(state, project) {
      state.projects.unshift(project)
    },
    
    UPDATE_PROJECT(state, updatedProject) {
      const index = state.projects.findIndex(p => p.id === updatedProject.id)
      if (index !== -1) {
        state.projects[index] = updatedProject
      }
    },
    
    REMOVE_PROJECT(state, projectId) {
      state.projects = state.projects.filter(p => p.id !== projectId)
    }
  },
  
  actions: {
    async fetchProjects({ commit }, params = {}) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/projects`, { params })
        
        commit('SET_PROJECTS', {
          projects: response.data.projects,
          pagination: {
            page: response.data.page,
            totalPages: response.data.totalPages,
            total: response.data.total
          }
        })
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch projects')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async fetchProject({ commit }, projectId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.get(`${API_URL}/projects/${projectId}`)
        commit('SET_CURRENT_PROJECT', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to fetch project')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async createProject({ commit }, formData) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.post(`${API_URL}/projects`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        commit('ADD_PROJECT', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to create project')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async updateProject({ commit }, { projectId, data }) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        const response = await axios.put(`${API_URL}/projects/${projectId}`, data)
        commit('UPDATE_PROJECT', response.data)
        
        return response.data
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to update project')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    
    async deleteProject({ commit }, projectId) {
      commit('SET_LOADING', true)
      commit('CLEAR_ERROR')
      
      try {
        await axios.delete(`${API_URL}/projects/${projectId}`)
        commit('REMOVE_PROJECT', projectId)
        
        return { success: true }
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.error || 'Failed to delete project')
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    }
  }
}
