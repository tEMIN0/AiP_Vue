<!-- Глава 4 - Компоненты -->
<template>
  <v-container v-if="!loading">
    <v-row>
      <v-col cols="12">
        <v-btn icon @click="$router.go(-1)">
          <v-icon>mdi-arrow-left</v-icon>
        </v-btn>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">{{ project.title }}</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12" md="8">
        <v-card>
          <v-card-title>Описание</v-card-title>
          <v-card-text>
            <p>{{ project.description }}</p>
            
            <v-chip v-if="project.type" class="mr-1">{{ project.type }}</v-chip>
            
            <v-chip
              v-for="(tag, index) in parsedTags"
              :key="index"
              class="mr-1"
            >
              {{ tag }}
            </v-chip>
          </v-card-text>
        </v-card>
        
        <!-- Глава 5 - Markdown просмотр -->
        <v-card class="mt-4">
          <v-card-title>Содержимое</v-card-title>
          <v-card-text>
            <MarkdownViewer v-if="currentVersion" :content="currentVersionContent" />
            <v-alert v-else type="info">Нет версий</v-alert>
          </v-card-text>
        </v-card>
        
        <!-- Версии -->
        <v-card class="mt-4">
          <v-card-title>История версий</v-card-title>
          <v-card-text>
            <v-list>
              <v-list-item
                v-for="version in project.versions"
                :key="version.id"
                @click="selectVersion(version)"
                :class="{ 'primary lighten-4': selectedVersionId === version.id }"
              >
                <v-list-item-content>
                  <v-list-item-title>Версия {{ version.version_number }}</v-list-item-title>
                  <v-list-item-subtitle>{{ version.message }}</v-list-item-subtitle>
                  <v-list-item-subtitle>{{ formatDate(version.created_at) }}</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
        
        <!-- Создание новой версии -->
        <v-card class="mt-4" v-if="isOwner">
          <v-card-title>Создать новую версию (1 COIN)</v-card-title>
          <v-card-text>
            <FileUploader
              @file-selected="handleVersionUpload"
              :loading="uploading"
              accept=".md"
            />
            
            <v-text-field
              v-model="versionMessage"
              label="Комментарий к версии"
              class="mt-4"
            ></v-text-field>
            
            <v-btn
              color="primary"
              :disabled="!selectedFile || balance < 1"
              :loading="uploading"
              @click="createVersion"
            >
              Создать версию (1 COIN)
            </v-btn>
            
            <v-alert v-if="balance < 1" type="warning" class="mt-2">
              Недостаточно COIN для создания версии
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="4">
        <v-card>
          <v-card-title>Информация</v-card-title>
          <v-card-text>
            <p><strong>Автор:</strong> {{ project.author_name }}</p>
            <p><strong>Просмотров:</strong> {{ project.views }}</p>
            <p><strong>Версий:</strong> {{ project.versions?.length || 0 }}</p>
            <p><strong>Создан:</strong> {{ formatDate(project.created_at) }}</p>
            <p><strong>Обновлен:</strong> {{ formatDate(project.updated_at) }}</p>
          </v-card-text>
          
          <v-card-actions v-if="isOwner">
            <v-btn color="error" @click="deleteProject">Удалить проект</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import { mapGetters } from 'vuex'
import MarkdownViewer from '../../components/shared/MarkdownViewer.vue'
import FileUploader from '../../components/shared/FileUploader.vue'
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  name: 'ProjectView',
  
  components: {
    MarkdownViewer,
    FileUploader
  },
  
  data: () => ({
    selectedVersionId: null,
    currentVersionContent: '',
    selectedFile: null,
    versionMessage: '',
    uploading: false
  }),
  
  computed: {
    ...mapGetters('projects', ['currentProject', 'loading']),
    ...mapGetters('user', ['user', 'balance']),
    
    project() {
      return this.currentProject || {}
    },
    
    parsedTags() {
      try {
        return JSON.parse(this.project.tags || '[]')
      } catch {
        return []
      }
    },
    
    currentVersion() {
      if (this.selectedVersionId) {
        return this.project.versions?.find(v => v.id === this.selectedVersionId)
      }
      return this.project.versions?.[0]
    },
    
    isOwner() {
      return this.user?.id === this.project.author_id
    }
  },
  
  async created() {
    await this.$store.dispatch('projects/fetchProject', this.$route.params.id)
    
    if (this.project.versions?.length > 0) {
      await this.loadVersionContent(this.project.versions[0])
    }
  },
  
  methods: {
    async selectVersion(version) {
      this.selectedVersionId = version.id
      await this.loadVersionContent(version)
    },
    
    async loadVersionContent(version) {
      try {
        const response = await axios.get(`${API_URL}/versions/${this.project.id}/${version.id}`)
        this.currentVersionContent = response.data.content
      } catch (error) {
        console.error('Error loading version:', error)
      }
    },
    
    handleVersionUpload(file) {
      this.selectedFile = file
    },
    
    async createVersion() {
      if (!this.selectedFile) return
      
      this.uploading = true
      
      const formData = new FormData()
      formData.append('file', this.selectedFile)
      formData.append('message', this.versionMessage)
      
      try {
        await axios.post(`${API_URL}/versions/${this.project.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        await this.$store.dispatch('projects/fetchProject', this.$route.params.id)
        await this.$store.dispatch('user/fetchUser')
        
        this.selectedFile = null
        this.versionMessage = ''
        
        this.$store.dispatch('shared/addNotification', {
          type: 'success',
          text: 'Версия создана успешно'
        })
      } catch (error) {
        this.$store.dispatch('shared/addNotification', {
          type: 'error',
          text: error.response?.data?.error || 'Ошибка создания версии'
        })
      } finally {
        this.uploading = false
      }
    },
    
    async deleteProject() {
      if (confirm('Вы уверены, что хотите удалить этот проект?')) {
        try {
          await this.$store.dispatch('projects/deleteProject', this.project.id)
          this.$router.push('/')
        } catch (error) {
          console.error('Error deleting project:', error)
        }
      }
    },
    
    formatDate(date) {
      return new Date(date).toLocaleDateString('ru-RU')
    }
  }
}
</script>
