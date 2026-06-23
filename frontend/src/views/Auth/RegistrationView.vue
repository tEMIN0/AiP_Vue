<!-- Глава 3 - Валидация полей ввода -->
<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>JournalistHub - Регистрация</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text>
            <v-form ref="form" v-model="valid" @submit.prevent="handleRegister">
              <!-- Глава 3.3 - Валидация полей ввода -->
              <v-text-field
                v-model="username"
                label="Имя пользователя"
                :rules="usernameRules"
                prepend-icon="mdi-account"
                required
              ></v-text-field>
              
              <v-text-field
                v-model="email"
                label="Email"
                :rules="emailRules"
                prepend-icon="mdi-email"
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
              
              <v-text-field
                v-model="confirmPassword"
                label="Подтвердите пароль"
                :rules="confirmPasswordRules"
                :type="showConfirmPassword ? 'text' : 'password'"
                prepend-icon="mdi-lock-check"
                :append-icon="showConfirmPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append="showConfirmPassword = !showConfirmPassword"
                required
              ></v-text-field>
            </v-form>
            
            <v-alert v-if="error" type="error" dismissible @input="clearError">
              {{ error }}
            </v-alert>
            
            <v-alert v-if="successMessage" type="success" dismissible>
              {{ successMessage }}
            </v-alert>
          </v-card-text>
          
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="primary" :loading="loading" :disabled="!valid" @click="handleRegister">
              Зарегистрироваться
            </v-btn>
          </v-card-actions>
          
          <v-card-text class="text-center">
            <router-link to="/login">Уже есть аккаунт? Войти</router-link>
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
  name: 'RegistrationView',
  
  data: () => ({
    valid: false,
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    showPassword: false,
    showConfirmPassword: false,
    successMessage: '',
    // Глава 3.3 - Правила валидации
    usernameRules: [
      v => !!v || 'Имя пользователя обязательно',
      v => v.length >= 3 || 'Минимум 3 символа',
      v => /^[a-zA-Z0-9_]+$/.test(v) || 'Только буквы, цифры и подчеркивание'
    ],
    emailRules: [
      v => !!v || 'Email обязателен',
      v => /.+@.+\..+/.test(v) || 'Некорректный email'
    ],
    passwordRules: [
      v => !!v || 'Пароль обязателен',
      v => v.length >= 6 || 'Минимум 6 символов'
    ],
    confirmPasswordRules: [
      v => !!v || 'Подтверждение пароля обязательно',
      v => v === this.password || 'Пароли не совпадают'
    ]
  }),
  
  computed: {
    ...mapGetters('user', ['loading', 'error'])
  },
  
  methods: {
    ...mapActions('user', ['register', 'clearError']),
    
    async handleRegister() {
      if (this.$refs.form.validate()) {
        try {
          await this.register({
            username: this.username,
            email: this.email,
            password: this.password,
            confirmPassword: this.confirmPassword
          })
          
          this.successMessage = 'Регистрация успешна! Теперь вы можете войти.'
          
          setTimeout(() => {
            this.$router.push('/login')
          }, 1500)
        } catch (error) {
          console.error('Registration error:', error)
        }
      }
    },
    
    clearError() {
      this.$store.commit('user/CLEAR_ERROR')
    }
  }
}
</script>
