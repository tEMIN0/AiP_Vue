<!-- Глава 4 - Компоненты -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Админ-панель: Проекты</h1>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12">
        <v-btn color="success" @click="exportToPDF" class="mb-4">
          <v-icon left>mdi-file-pdf</v-icon>
          Скачать PDF
        </v-btn>
      </v-col>
    </v-row>
    
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-simple-table ref="projectsTable">
            <template v-slot:default>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Автор</th>
                  <th>Версий</th>
                  <th>Статус</th>
                  <th>Дата создания</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="project in projects" :key="project.id">
                  <td>{{ project.id }}</td>
                  <td>{{ project.title }}</td>
                  <td>{{ project.author_name }}</td>
                  <td>{{ project.version_count }}</td>
                  <td>
                    <v-chip :color="project.status === 'published' ? 'success' : 'error'" dark>
                      {{ project.status }}
                    </v-chip>
                  </td>
                  <td>{{ formatDate(project.created_at) }}</td>
                  <td>
                    <v-btn icon @click="$router.push(`/project/${project.id}`)">
                      <v-icon>mdi-eye</v-icon>
                    </v-btn>
                    
                    <v-btn
                      icon
                      :color="project.status === 'published' ? 'error' : 'success'"
                      @click="toggleProjectStatus(project)"
                    >
                      <v-icon>{{ project.status === 'published' ? 'mdi-block-helper' : 'mdi-check-circle' }}</v-icon>
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </template>
          </v-simple-table>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
// Глава 10 - Vuex
import { mapGetters } from 'vuex'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default {
  name: 'AdminWorksView',
  
  computed: {
    ...mapGetters('admin', ['projects', 'loading'])
  },
  
  async created() {
    await this.fetchProjects()
  },
  
  methods: {
    async fetchProjects() {
      await this.$store.dispatch('admin/fetchProjects')
    },
    
    async toggleProjectStatus(project) {
      const newStatus = project.status === 'published' ? 'blocked' : 'published'
      try {
        await this.$store.dispatch('admin/updateProjectStatus', {
          projectId: project.id,
          status: newStatus
        })
        project.status = newStatus
      } catch (error) {
        console.error('Error updating project status:', error)
      }
    },
    
    formatDate(date) {
      return new Date(date).toLocaleDateString('ru-RU')
    },
    
    exportToPDF() {
      const doc = new jsPDF()
      
      // Добавляем шрифт для кириллицы (упрощенный вариант)
      doc.setFont('helvetica')
      doc.setFontSize(16)
      doc.text('JournalistHub - Проекты', 14, 20)
      
      const tableData = this.projects.map(project => [
        project.id.toString(),
        project.title,
        project.author_name,
        project.version_count.toString(),
        project.status,
        this.formatDate(project.created_at)
      ])
      
      doc.autoTable({
        head: [['ID', 'Название', 'Автор', 'Версий', 'Статус', 'Дата']],
        body: tableData,
        startY: 30,
        styles: {
          fontSize: 10,
          cellPadding: 3
        }
      })
      
      doc.save('projects.pdf')
    }
  }
}
</script>
