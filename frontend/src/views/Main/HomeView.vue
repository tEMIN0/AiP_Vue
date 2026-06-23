<!-- Глава 4 - Компоненты -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">JournalistHub - Лента проектов</h1>
      </v-col>
    </v-row>
    
    <!-- Фильтры -->
    <v-row>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="search"
          label="Поиск"
          prepend-icon="mdi-magnify"
          clearable
          @input="debouncedSearch"
        ></v-text-field>
      </v-col>
      
      <v-col cols="12" md="3">
        <v-select
          v-model="selectedType"
          :items="types"
          label="Тип проекта"
          clearable
          @change="fetchProjects"
        ></v-select>
      </v-col>
      
      <v-col cols="12" md="3">
        <v-select
          v-model="sortBy"
          :items="sortOptions"
          label="Сортировка"
          @change="fetchProjects"
        ></v-select>
      </v-col>
      
      <v-col cols="12" md="2">
        <v-btn color="primary" block @click="$router.push('/project/new')">
          <v-icon left>mdi-plus</v-icon>
          Создать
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
    
    <!-- Пагинация -->
    <v-row v-if="pagination.totalPages > 1">
      <v-col cols="12" class="text-center">
        <v-pagination
          v-model="currentPage"
          :length="pagination.totalPages"
          @input="fetchProjects"
        ></v-pagination>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 4 - Компоненты и Глава 10 - Vuex
import { mapGetters } from 'vuex'
import ProjectCard from '../../components/shared/ProjectCard.vue'
import debounce from 'lodash/debounce'

export default {
  name: 'HomeView',
  
  components: {
    ProjectCard
  },
  
  data: () => ({
    search: '',
    selectedType: null,
    sortBy: 'created_at',
    currentPage: 1,
    types: ['Investigation', 'News', 'Opinion', 'Analysis', 'Feature', 'Review'],
    sortOptions: [
      { text: 'По дате создания', value: 'created_at' },
      { text: 'По дате обновления', value: 'updated_at' },
      { text: 'По просмотрам', value: 'views' },
      { text: 'По названию', value: 'title' }
    ]
  }),
  
  computed: {
    ...mapGetters('projects', ['projects', 'loading', 'pagination'])
  },
  
  created() {
    this.debouncedSearch = debounce(this.fetchProjects, 500)
    this.fetchProjects()
  },
  
  methods: {
    async fetchProjects() {
      const params = {
        page: this.currentPage,
        sort: this.sortBy,
        order: 'DESC'
      }
      
      if (this.search) {
        params.search = this.search
      }
      
      if (this.selectedType) {
        params.type = this.selectedType
      }
      
      await this.$store.dispatch('projects/fetchProjects', params)
    },
    
    viewProject(projectId) {
      this.$router.push(`/project/${projectId}`)
    }
  }
}
</script>
