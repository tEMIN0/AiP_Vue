<!-- Глава 3 - Валидация полей ввода -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Редактировать профиль</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-text>
            <v-form ref="form" v-model="valid">
              <!-- Глава 3.3 - Валидация полей ввода -->
              <v-text-field
                v-model="username"
                label="Имя пользователя"
                :rules="usernameRules"
                required
              ></v-text-field>
              
              <v-textarea
                v-model="bio"
                label="О себе"
                rows="3"
              ></v-textarea>
              
              <v-select
                v-model="theme"
                :items="themes"
                label="Тема оформления"
                required
              ></v-select>
              
              <FileUploader
                label="Загрузить аватар"
                accept="image/*"
                :loading="loading"
                @file-selected="handleFileSelect"
              />
              
              <v-btn
                color="primary"
                :disabled="!valid || loading"
                :loading="loading"
                @click="updateProfile"
                class="mt-4"
              >
                Сохранить изменения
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
import { mapGetters } from 'vuex'
import FileUploader from '../../components/shared/FileUploader.vue'

export default {
  name: 'EditProfileView',
  
  components: {
    FileUploader
  },
  
  data: () => ({
    valid: false,
    username: '',
    bio: '',
    theme: 'light',
    selectedFile: null,
    loading: false,
    themes: ['light', 'dark', 'system'],
    // Глава 3.3 - Правила валидации
    usernameRules: [
      v => !!v || 'Имя пользователя обязательно',
      v => v.length >= 3 || 'Минимум 3 символа'
    ]
  }),
  
  computed: {
    ...mapGetters('user', ['user'])
  },
  
  created() {
    if (this.user) {
      this.username = this.user.username
      this.bio = this.user.bio || ''
      this.theme = this.user.theme || 'light'
    }
  },
  
  methods: {
    handleFileSelect(file) {
      this.selectedFile = file
    },
    
    async updateProfile() {
      if (this.$refs.form.validate()) {
        this.loading = true
        
        const formData = new FormData()
        formData.append('username', this.username)
        formData.append('bio', this.bio)
        formData.append('theme', this.theme)
        
        if (this.selectedFile) {
          formData.append('avatar', this.selectedFile)
        }
        
        try {
          await this.$store.dispatch('user/updateProfile', formData)
          this.$router.push(`/profile/${this.user.id}`)
        } catch (error) {
          console.error('Error updating profile:', error)
        } finally {
          this.loading = false
        }
      }
    }
  }
}
</script>
