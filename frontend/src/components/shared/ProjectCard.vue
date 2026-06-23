<!-- Глава 4 - Компоненты -->
<template>
  <v-card class="project-card" hover @click="$emit('click')">
    <v-card-title>{{ project.title }}</v-card-title>
    
    <v-card-subtitle>
      <v-avatar size="24" class="mr-2">
        <img v-if="project.author_avatar" :src="project.author_avatar" :alt="project.author_name" />
        <v-icon v-else>mdi-account</v-icon>
      </v-avatar>
      {{ project.author_name }}
    </v-card-subtitle>
    
    <v-card-text>
      <p>{{ project.description }}</p>
      
      <v-chip v-if="project.type" small class="mr-1">{{ project.type }}</v-chip>
      
      <v-chip
        v-for="(tag, index) in parsedTags"
        :key="index"
        small
        class="mr-1"
      >
        {{ tag }}
      </v-chip>
    </v-card-text>
    
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-icon small class="mr-1">mdi-eye</v-icon>
      {{ project.views }}
      
      <v-icon small class="ml-3 mr-1">mdi-clock-outline</v-icon>
      {{ formatDate(project.created_at) }}
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: 'ProjectCard',
  
  props: {
    project: {
      type: Object,
      required: true
    }
  },
  
  computed: {
    parsedTags() {
      try {
        return JSON.parse(this.project.tags || '[]')
      } catch {
        return []
      }
    }
  },
  
  methods: {
    formatDate(date) {
      return new Date(date).toLocaleDateString('ru-RU')
    }
  }
}
</script>

<style scoped>
.project-card {
  cursor: pointer;
  height: 100%;
}
</style>
