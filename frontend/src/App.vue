<!-- Глава 2 - Основы Vue 3 -->
<template>
  <v-app>
    <AppHeader v-if="isAuthenticated" />
    <AppDrawer v-if="isAuthenticated" />
    
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script>
// Глава 4 - Компоненты
import AppHeader from './components/layout/AppHeader.vue'
import AppDrawer from './components/layout/AppDrawer.vue'
import { mapGetters } from 'vuex'

export default {
  name: 'App',
  
  components: {
    AppHeader,
    AppDrawer
  },
  
  computed: {
    // Глава 10 - Vuex getters
    ...mapGetters('user', ['isAuthenticated'])
  },
  
  async created() {
    // Глава 15 - Проверка сессии при загрузке
    const token = localStorage.getItem('token')
    if (token) {
      await this.$store.dispatch('user/fetchUser')
    }
  }
}
</script>

<style>
/* Глава 7 - Стилизация */
#app {
  font-family: 'Roboto', sans-serif;
}
</style>
