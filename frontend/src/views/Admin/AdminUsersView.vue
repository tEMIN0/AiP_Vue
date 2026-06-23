<!-- Глава 4 - Компоненты -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Админ-панель: Пользователи</h1>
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
          <v-simple-table ref="usersTable">
            <template v-slot:default>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Имя пользователя</th>
                  <th>Email</th>
                  <th>Баланс</th>
                  <th>Проектов</th>
                  <th>Роль</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id">
                  <td>{{ user.id }}</td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.email }}</td>
                  <td>
                    <v-edit-dialog
                      :return-value.sync="user.balance"
                      large
                      persistent
                      @save="updateUserBalance(user)"
                    >
                      <div>
                        <v-chip color="yellow darken-3" text-color="black">
                          <v-icon left>mdi-coins</v-icon>
                          {{ user.balance }}
                        </v-chip>
                      </div>
                      <template v-slot:input>
                        <v-text-field
                          v-model="user.balance"
                          label="Баланс"
                          type="number"
                          single-line
                          counter
                        ></v-text-field>
                      </template>
                    </v-edit-dialog>
                  </td>
                  <td>{{ user.project_count }}</td>
                  <td>
                    <v-select
                      v-model="user.role"
                      :items="['user', 'admin']"
                      dense
                      @change="updateUserRole(user)"
                    ></v-select>
                  </td>
                  <td>
                    <v-btn icon @click="$router.push(`/profile/${user.id}`)">
                      <v-icon>mdi-eye</v-icon>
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
  name: 'AdminUsersView',
  
  computed: {
    ...mapGetters('admin', ['users', 'loading'])
  },
  
  async created() {
    await this.fetchUsers()
  },
  
  methods: {
    async fetchUsers() {
      await this.$store.dispatch('admin/fetchUsers')
    },
    
    async updateUserBalance(user) {
      try {
        await this.$store.dispatch('admin/updateUser', {
          userId: user.id,
          data: { balance: user.balance }
        })
      } catch (error) {
        console.error('Error updating user balance:', error)
      }
    },
    
    async updateUserRole(user) {
      try {
        await this.$store.dispatch('admin/updateUser', {
          userId: user.id,
          data: { role: user.role }
        })
      } catch (error) {
        console.error('Error updating user role:', error)
      }
    },
    
    exportToPDF() {
      const doc = new jsPDF()
      
      // Добавляем шрифт для кириллицы (упрощенный вариант)
      doc.setFont('helvetica')
      doc.setFontSize(16)
      doc.text('JournalistHub - Пользователи', 14, 20)
      
      const tableData = this.users.map(user => [
        user.id,
        user.username,
        user.email,
        user.balance.toString(),
        user.project_count.toString(),
        user.role
      ])
      
      doc.autoTable({
        head: [['ID', 'Имя', 'Email', 'Баланс', 'Проектов', 'Роль']],
        body: tableData,
        startY: 30,
        styles: {
          fontSize: 10,
          cellPadding: 3
        }
      })
      
      doc.save('users.pdf')
    }
  }
}
</script>
