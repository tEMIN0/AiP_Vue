<!-- Глава 4 - Компоненты -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Таблица лидеров</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12">
        <v-tabs v-model="activeTab" background-color="primary" dark>
          <v-tab>По проектам</v-tab>
          <v-tab>По подписчикам</v-tab>
          <v-tab>По балансу</v-tab>
        </v-tabs>
        
        <v-tabs-items v-model="activeTab">
          <!-- По проектам -->
          <v-tab-item>
            <v-card>
              <v-simple-table>
                <template v-slot:default>
                  <thead>
                    <tr>
                      <th>Место</th>
                      <th>Пользователь</th>
                      <th>Проектов</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(user, index) in leaderboard.topProjects" :key="user.id">
                      <td>
                        <v-chip :color="getMedalColor(index)" dark>
                          {{ index + 1 }}
                        </v-chip>
                      </td>
                      <td>
                        <v-avatar size="32" class="mr-2">
                          <img v-if="user.avatar" :src="user.avatar" :alt="user.username" />
                          <v-icon v-else>mdi-account</v-icon>
                        </v-avatar>
                        {{ user.username }}
                      </td>
                      <td>{{ user.project_count }}</td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
            </v-card>
          </v-tab-item>
          
          <!-- По подписчикам -->
          <v-tab-item>
            <v-card>
              <v-simple-table>
                <template v-slot:default>
                  <thead>
                    <tr>
                      <th>Место</th>
                      <th>Пользователь</th>
                      <th>Подписчиков</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(user, index) in leaderboard.topFollowers" :key="user.id">
                      <td>
                        <v-chip :color="getMedalColor(index)" dark>
                          {{ index + 1 }}
                        </v-chip>
                      </td>
                      <td>
                        <v-avatar size="32" class="mr-2">
                          <img v-if="user.avatar" :src="user.avatar" :alt="user.username" />
                          <v-icon v-else>mdi-account</v-icon>
                        </v-avatar>
                        {{ user.username }}
                      </td>
                      <td>{{ user.followers_count }}</td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
            </v-card>
          </v-tab-item>
          
          <!-- По балансу -->
          <v-tab-item>
            <v-card>
              <v-simple-table>
                <template v-slot:default>
                  <thead>
                    <tr>
                      <th>Место</th>
                      <th>Пользователь</th>
                      <th>Баланс COIN</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(user, index) in leaderboard.topBalance" :key="user.id">
                      <td>
                        <v-chip :color="getMedalColor(index)" dark>
                          {{ index + 1 }}
                        </v-chip>
                      </td>
                      <td>
                        <v-avatar size="32" class="mr-2">
                          <img v-if="user.avatar" :src="user.avatar" :alt="user.username" />
                          <v-icon v-else>mdi-account</v-icon>
                        </v-avatar>
                        {{ user.username }}
                      </td>
                      <td>
                        <v-chip color="yellow darken-3" text-color="black">
                          <v-icon left>mdi-coins</v-icon>
                          {{ user.balance }}
                        </v-chip>
                      </td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
            </v-card>
          </v-tab-item>
        </v-tabs-items>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 10 - Vuex
import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:5000/api'

export default {
  name: 'LeaderboardView',
  
  data: () => ({
    activeTab: 0,
    leaderboard: {
      topProjects: [],
      topFollowers: [],
      topBalance: []
    },
    loading: false
  }),
  
  async created() {
    await this.fetchLeaderboard()
  },
  
  methods: {
    async fetchLeaderboard() {
      this.loading = true
      try {
        const response = await axios.get(`${API_URL}/leaderboard`)
        this.leaderboard = response.data
      } catch (error) {
        console.error('Error fetching leaderboard:', error)
      } finally {
        this.loading = false
      }
    },
    
    getMedalColor(index) {
      if (index === 0) return 'yellow darken-3'
      if (index === 1) return 'grey lighten-2'
      if (index === 2) return 'orange darken-3'
      return 'grey'
    }
  }
}
</script>
