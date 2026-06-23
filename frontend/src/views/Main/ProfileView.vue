<!-- Глава 4 - Компоненты -->
<template>
  <v-container v-if="!loading">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Профиль пользователя</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12" md="4">
        <v-card>
          <v-card-text class="text-center">
            <v-avatar size="120" class="mb-4">
              <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.username" />
              <v-icon v-else size="120">mdi-account-circle</v-icon>
            </v-avatar>
            
            <h2 class="text-h5">{{ profile.username }}</h2>
            <p class="text-body-1">{{ profile.email }}</p>
            
            <v-divider class="my-4"></v-divider>
            
            <p><strong>Баланс:</strong> {{ profile.balance }} COIN</p>
            <p><strong>Проектов:</strong> {{ profile.projectCount }}</p>
            <p><strong>Подписчиков:</strong> {{ profile.followersCount }}</p>
            <p><strong>Подписок:</strong> {{ profile.followingCount }}</p>
            
            <v-btn
              v-if="isOwnProfile"
              color="primary"
              @click="$router.push('/profile/edit')"
              class="mt-4"
            >
              Редактировать профиль
            </v-btn>
            
            <v-btn
              v-if="!isOwnProfile"
              :color="isFollowing ? 'error' : 'primary'"
              @click="toggleSubscribe"
              class="mt-4"
              :loading="subscribing"
            >
              {{ isFollowing ? 'Отписаться' : 'Подписаться' }}
            </v-btn>
          </v-card-text>
        </v-card>
        
        <!-- Подписчики -->
        <v-card class="mt-4">
          <v-card-title>Подписчики ({{ profile.followers?.length || 0 }})</v-card-title>
          <v-list>
            <v-list-item
              v-for="follower in profile.followers"
              :key="follower.id"
              @click="$router.push(`/profile/${follower.id}`)"
            >
              <v-list-item-icon>
                <v-avatar size="32">
                  <img v-if="follower.avatar" :src="follower.avatar" :alt="follower.username" />
                  <v-icon v-else>mdi-account</v-icon>
                </v-avatar>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>{{ follower.username }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
        
        <!-- Подписки -->
        <v-card class="mt-4">
          <v-card-title>Подписки ({{ profile.following?.length || 0 }})</v-card-title>
          <v-list>
            <v-list-item
              v-for="following in profile.following"
              :key="following.id"
              @click="$router.push(`/profile/${following.id}`)"
            >
              <v-list-item-icon>
                <v-avatar size="32">
                  <img v-if="following.avatar" :src="following.avatar" :alt="following.username" />
                  <v-icon v-else>mdi-account</v-icon>
                </v-avatar>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>{{ following.username }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="8">
        <v-card>
          <v-card-title>Проекты пользователя</v-card-title>
          <v-card-text>
            <v-row>
              <v-col
                v-for="project in profile.projects"
                :key="project.id"
                cols="12"
                md="6"
              >
                <ProjectCard :project="project" @click="viewProject(project.id)" />
              </v-col>
            </v-row>
            
            <v-alert v-if="!profile.projects || profile.projects.length === 0" type="info">
              У пользователя пока нет проектов
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import { mapGetters } from 'vuex'
import ProjectCard from '../../components/shared/ProjectCard.vue'
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  name: 'ProfileView',
  
  components: {
    ProjectCard
  },
  
  data: () => ({
    profile: {},
    loading: false,
    subscribing: false
  }),
  
  computed: {
    ...mapGetters('user', ['user']),
    ...mapGetters('subscriptions', ['isFollowing']),
    
    isOwnProfile() {
      return this.user?.id === parseInt(this.$route.params.id)
    }
  },
  
  async created() {
    await this.fetchProfile()
  },
  
  methods: {
    async fetchProfile() {
      this.loading = true
      try {
        const response = await axios.get(`${API_URL}/users/${this.$route.params.id}`)
        this.profile = response.data
        
        // Проверяем подписку
        if (this.user && !this.isOwnProfile) {
          await this.$store.dispatch('subscriptions/fetchFollowing', this.user.id)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        this.loading = false
      }
    },
    
    async toggleSubscribe() {
      this.subscribing = true
      try {
        if (this.isFollowing(this.profile.id)) {
          await this.$store.dispatch('subscriptions/unsubscribe', this.profile.id)
        } else {
          await this.$store.dispatch('subscriptions/subscribe', this.profile.id)
        }
        await this.fetchProfile()
      } catch (error) {
        console.error('Error toggling subscription:', error)
      } finally {
        this.subscribing = false
      }
    },
    
    viewProject(projectId) {
      this.$router.push(`/project/${projectId}`)
    }
  }
}
</script>
