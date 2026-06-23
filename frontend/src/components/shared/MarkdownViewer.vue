<!-- Глава 4 - Компоненты -->
<template>
  <div class="markdown-viewer" v-html="renderedContent"></div>
</template>

<script>
import { marked } from 'marked'

export default {
  name: 'MarkdownViewer',
  
  props: {
    content: {
      type: String,
      default: ''
    }
  },
  
  computed: {
    renderedContent() {
      return marked(this.content)
    }
  }
}
</script>

<style scoped>
.markdown-viewer {
  line-height: 1.6;
}

.markdown-viewer :deep(h1) {
  font-size: 2em;
  font-weight: bold;
  margin: 0.67em 0;
}

.markdown-viewer :deep(h2) {
  font-size: 1.5em;
  font-weight: bold;
  margin: 0.83em 0;
}

.markdown-viewer :deep(p) {
  margin: 1em 0;
}

.markdown-viewer :deep(code) {
  background-color: #f5f5f5;
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-family: monospace;
}

.markdown-viewer :deep(pre) {
  background-color: #f5f5f5;
  padding: 1em;
  border-radius: 5px;
  overflow-x: auto;
}

.markdown-viewer :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.markdown-viewer :deep(blockquote) {
  border-left: 4px solid #ddd;
  padding-left: 1em;
  margin-left: 0;
  color: #666;
}

.markdown-viewer :deep(ul), .markdown-viewer :deep(ol) {
  margin: 1em 0;
  padding-left: 2em;
}

.markdown-viewer :deep(li) {
  margin: 0.5em 0;
}

.markdown-viewer :deep(a) {
  color: #1976d2;
  text-decoration: none;
}

.markdown-viewer :deep(a:hover) {
  text-decoration: underline;
}
</style>
