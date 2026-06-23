<!-- Глава 4 - Компоненты -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Мои проекты</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12">
        <v-btn color="primary" @click="$router.push('/project/new')">
          <v-icon left>mdi-plus</v-icon>
          Создать новый проект
        </v-btn>
      </v-col>
    </v-row>
    
    <!-- Глава 5 - v-for: отображение проектов -->
    <v-row v-if="!loading">
      <v-col
        v-for="project in projects"
        :key="project.id"
        cols="12"
        md="6"
        lg="4"
      >
        <ProjectCard :project="project" @click="viewProject(project.id)" />
      </v-col>
    </v-row>
    
    <!-- Загрузка -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
      </v-col>
    </v-row>
    
    <!-- Пустое состояние -->
    <v-row v-if="!loading && projects.length === 0">
      <v-col cols="12" class="text-center">
        <v-alert type="info">
          У вас пока нет проектов. Создайте свой первый проект!
        </v-alert>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import { mapGetters } from 'vuex'
import ProjectCard from '../../components/shared/ProjectCard.vue'

export default {
  name: 'MyProjectsView',
  
  components: {
    ProjectCard
  },
  
  computed: {
    ...mapGetters('projects', ['projects', 'loading']),
    ...mapGetters('user', ['user'])
  },
  
  async created() {
    await this.fetchMyProjects()
  },
  
  methods: {
    async fetchMyProjects() {
      await this.$store.dispatch('projects/fetchProjects', { author: this.user.id })
    },
    
    viewProject(projectId) {
      this.$router.push(`/project/${projectId}`)
    }
  }
}
</script>
