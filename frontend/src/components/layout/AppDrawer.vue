<!-- Глава 4 - Компоненты -->
<template>
  <v-navigation-drawer v-model="drawer" app>
    <v-list>
      <v-list-item>
        <v-list-item-content>
          <v-list-item-title class="text-h6">
            {{ user?.username }}
          </v-list-item-title>
          <v-list-item-subtitle>{{ user?.email }}</v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
      
      <v-divider></v-divider>
      
      <v-list-item to="/">
        <v-list-item-icon>
          <v-icon>mdi-home</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Главная</v-list-item-title>
      </v-list-item>
      
      <v-list-item to="/projects">
        <v-list-item-icon>
          <v-icon>mdi-folder-multiple</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Мои проекты</v-list-item-title>
      </v-list-item>
      
      <v-list-item to="/project/new">
        <v-list-item-icon>
          <v-icon>mdi-plus-circle</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Создать проект</v-list-item-title>
      </v-list-item>
      
      <v-list-item to="/leaderboard">
        <v-list-item-icon>
          <v-icon>mdi-trophy</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Таблица лидеров</v-list-item-title>
      </v-list-item>
      
      <!-- Глава 10 - Vuex: подписки -->
      <v-list-group v-if="following.length > 0">
        <template v-slot:activator>
          <v-list-item-icon>
            <v-icon>mdi-account-group</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Подписки</v-list-item-title>
        </template>
        
        <v-list-item
          v-for="author in following"
          :key="author.id"
          :to="`/profile/${author.id}`"
        >
          <v-list-item-icon>
            <v-avatar size="24">
              <img v-if="author.avatar" :src="author.avatar" :alt="author.username" />
              <v-icon v-else>mdi-account</v-icon>
            </v-avatar>
          </v-list-item-icon>
          <v-list-item-title>{{ author.username }}</v-list-item-title>
        </v-list-item>
      </v-list-group>
      
      <v-divider></v-divider>
      
      <!-- Админ-панель -->
      <v-list-item v-if="user?.role === 'admin'" to="/admin/users">
        <v-list-item-icon>
          <v-icon>mdi-shield-account</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Админ: Пользователи</v-list-item-title>
      </v-list-item>
      
      <v-list-item v-if="user?.role === 'admin'" to="/admin/works">
        <v-list-item-icon>
          <v-icon>mdi-file-document-multiple</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Админ: Проекты</v-list-item-title>
      </v-list-item>
      
      <v-divider></v-divider>
      
      <!-- Глава 7 - Темы Vuetify -->
      <v-list-item @click="showThemeDialog = true">
        <v-list-item-icon>
          <v-icon>mdi-palette</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Настройки темы</v-list-item-title>
      </v-list-item>
      
      <v-list-item @click="handleLogout">
        <v-list-item-icon>
          <v-icon>mdi-logout</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Выйти</v-list-item-title>
      </v-list-item>
    </v-list>
    
    <!-- Диалог выбора темы -->
    <v-dialog v-model="showThemeDialog" max-width="400">
      <v-card>
        <v-card-title>Выберите тему</v-card-title>
        <v-card-text>
          <v-radio-group v-model="selectedTheme">
            <v-radio label="Светлая" value="light"></v-radio>
            <v-radio label="Темная" value="dark"></v-radio>
            <v-radio label="Системная" value="system"></v-radio>
          </v-radio-group>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" @click="applyTheme">Применить</v-btn>
          <v-btn @click="showThemeDialog = false">Отмена</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-navigation-drawer>
</template>

<script>
// Глава 10 - Vuex
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'AppDrawer',
  
  data: () => ({
    showThemeDialog: false,
    selectedTheme: 'light'
  }),
  
  computed: {
    ...mapGetters('user', ['user']),
    ...mapGetters('shared', ['drawer', 'theme']),
    ...mapGetters('subscriptions', ['following']),
    
    drawer: {
      get() {
        return this.$store.getters['shared/drawer']
      },
      set(value) {
        this.$store.commit('shared/SET_DRAWER', value)
      }
    }
  },
  
  async created() {
    // Глава 10 - Загрузка подписок
    if (this.user) {
      await this.$store.dispatch('subscriptions/fetchFollowing', this.user.id)
    }
    
    this.selectedTheme = this.theme
  },
  
  methods: {
    ...mapActions('shared', ['setTheme']),
    ...mapActions('user', ['logout']),
    
    async applyTheme() {
      await this.setTheme(this.selectedTheme)
      this.showThemeDialog = false
    },
    
    async handleLogout() {
      await this.logout()
      this.$router.push('/login')
    }
  }
}
</script>
