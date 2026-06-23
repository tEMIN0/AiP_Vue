<!-- Глава 4 - Компоненты -->
<template>
  <v-app-bar app color="primary" dark>
    <v-app-bar-nav-icon @click="toggleDrawer"></v-app-bar-nav-icon>
    
    <v-toolbar-title>
      <router-link to="/" class="white--text text-decoration-none">
        JournalistHub
      </router-link>
    </v-toolbar-title>
    
    <v-spacer></v-spacer>
    
    <!-- Глава 10 - Vuex: отображение баланса -->
    <v-chip class="ma-2" color="yellow darken-3" text-color="black">
      <v-icon left>mdi-coins</v-icon>
      {{ balance }} COIN
    </v-chip>
    
    <v-menu offset-y>
      <template v-slot:activator="{ props }">
        <v-btn icon v-bind="props">
          <v-avatar v-if="user?.avatar" size="36">
            <img :src="user.avatar" :alt="user.username" />
          </v-avatar>
          <v-icon v-else>mdi-account-circle</v-icon>
        </v-btn>
      </template>
      
      <v-list>
        <v-list-item @click="$router.push(`/profile/${user.id}`)">
          <v-list-item-title>Профиль</v-list-item-title>
        </v-list-item>
        
        <v-list-item @click="$router.push('/profile/edit')">
          <v-list-item-title>Редактировать профиль</v-list-item-title>
        </v-list-item>
        
        <v-divider></v-divider>
        
        <v-list-item @click="handleLogout">
          <v-list-item-title>
            <v-icon left>mdi-logout</v-icon>
            Выйти
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script>
// Глава 10 - Vuex
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'AppHeader',
  
  computed: {
    ...mapGetters('user', ['user', 'balance'])
  },
  
  methods: {
    ...mapActions('shared', ['toggleDrawer']),
    ...mapActions('user', ['logout']),
    
    async handleLogout() {
      await this.logout()
      this.$router.push('/login')
    }
  }
}
</script>
