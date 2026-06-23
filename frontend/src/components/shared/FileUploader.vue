<!-- Глава 4 - Компоненты -->
<template>
  <div>
    <v-file-input
      :label="label"
      :accept="accept"
      :loading="loading"
      :disabled="loading"
      @change="handleFileChange"
      :rules="fileRules"
      show-size
      truncate-length="50"
    ></v-file-input>
  </div>
</template>

<script>
export default {
  name: 'FileUploader',
  
  props: {
    label: {
      type: String,
      default: 'Выберите файл'
    },
    accept: {
      type: String,
      default: '*'
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  
  data: () => ({
    fileRules: [
      value => !value || value.size < 5000000 || 'Размер файла не должен превышать 5 MB'
    ]
  }),
  
  methods: {
    handleFileChange(event) {
      const file = event.target.files[0]
      if (file) {
        this.$emit('file-selected', file)
      }
    }
  }
}
</script>
