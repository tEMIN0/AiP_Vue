<!-- Глава 3 - Валидация полей ввода -->
<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>JournalistHub - Вход</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text>
            <v-form ref="form" v-model="valid" @submit.prevent="handleLogin">
              <!-- Глава 3.3 - Валидация полей ввода -->
              <v-text-field
                v-model="username"
                label="Имя пользователя"
                :rules="usernameRules"
                prepend-icon="mdi-account"
                required
              ></v-text-field>
              
              <v-text-field
                v-model="password"
                label="Пароль"
                :rules="passwordRules"
                :type="showPassword ? 'text' : 'password'"
                prepend-icon="mdi-lock"
                :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append="showPassword = !showPassword"
                required
              ></v-text-field>
            </v-form>
            
            <v-alert v-if="error" type="error" dismissible @input="clearError">
              {{ error }}
            </v-alert>
          </v-card-text>
          
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="primary" :loading="loading" :disabled="!valid" @click="handleLogin">
              Войти
            </v-btn>
          </v-card-actions>
          
          <v-card-text class="text-center">
            <router-link to="/register">Нет аккаунта? Зарегистрироваться</router-link>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import { mapActions, mapGetters } from 'vuex'

export default {
  name: 'LoginView',
  
  data: () => ({
    valid: false,
    username: '',
    password: '',
    showPassword: false,
    // Глава 3.3 - Правила валидации
    usernameRules: [
      v => !!v || 'Имя пользователя обязательно',
      v => v.length >= 3 || 'Минимум 3 символа'
    ],
    passwordRules: [
      v => !!v || 'Пароль обязателен',
      v => v.length >= 6 || 'Минимум 6 символов'
    ]
  }),
  
  computed: {
    ...mapGetters('user', ['loading', 'error'])
  },
  
  methods: {
    ...mapActions('user', ['login', 'clearError']),
    
    async handleLogin() {
      if (this.$refs.form.validate()) {
        try {
          await this.login({
            username: this.username,
            password: this.password
          })
          
          this.$router.push('/')
        } catch (error) {
          console.error('Login error:', error)
        }
      }
    },
    
    clearError() {
      this.$store.commit('user/CLEAR_ERROR')
    }
  }
}
</script>
