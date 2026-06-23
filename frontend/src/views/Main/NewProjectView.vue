<!-- Глава 3 - Валидация полей ввода -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Создать новый проект</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12" md="8">
        <v-card>
          <v-card-text>
            <v-form ref="form" v-model="valid">
              <!-- Глава 3.3 - Валидация полей ввода -->
              <v-text-field
                v-model="title"
                label="Название проекта"
                :rules="titleRules"
                required
              ></v-text-field>
              
              <v-textarea
                v-model="description"
                label="Описание"
                :rules="descriptionRules"
                required
                rows="3"
              ></v-textarea>
              
              <v-select
                v-model="type"
                :items="types"
                label="Тип проекта"
                required
              ></v-select>
              
              <v-combobox
                v-model="tags"
                label="Теги (через запятую)"
                chips
                multiple
              ></v-combobox>
              
              <FileUploader
                label="Загрузите .md файл"
                accept=".md"
                :loading="loading"
                @file-selected="handleFileSelect"
              />
              
              <v-btn
                color="primary"
                :disabled="!valid || !selectedFile || loading"
                :loading="loading"
                @click="createProject"
                class="mt-4"
              >
                Создать проект
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import FileUploader from '../../components/shared/FileUploader.vue'

export default {
  name: 'NewProjectView',
  
  components: {
    FileUploader
  },
  
  data: () => ({
    valid: false,
    title: '',
    description: '',
    type: '',
    tags: [],
    selectedFile: null,
    loading: false,
    types: ['Investigation', 'News', 'Opinion', 'Analysis', 'Feature', 'Review'],
    // Глава 3.3 - Правила валидации
    titleRules: [
      v => !!v || 'Название обязательно',
      v => v.length >= 3 || 'Минимум 3 символа'
    ],
    descriptionRules: [
      v => !!v || 'Описание обязательно',
      v => v.length >= 10 || 'Минимум 10 символов'
    ]
  }),
  
  methods: {
    handleFileSelect(file) {
      this.selectedFile = file
    },
    
    async createProject() {
      if (this.$refs.form.validate() && this.selectedFile) {
        this.loading = true
        
        const formData = new FormData()
        formData.append('title', this.title)
        formData.append('description', this.description)
        formData.append('type', this.type)
        formData.append('tags', this.tags.join(','))
        formData.append('file', this.selectedFile)
        
        try {
          const response = await this.$store.dispatch('projects/createProject', formData)
          this.$router.push(`/project/${response.id}`)
        } catch (error) {
          console.error('Error creating project:', error)
        } finally {
          this.loading = false
        }
      }
    }
  }
}
</script>
