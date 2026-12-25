import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'notices',
      transformIndexHtml(html) {
        const notices = readFileSync(new URL('./NOTICES.txt', import.meta.url), 'utf8')
        return html + '\n<!--\n' + notices.replaceAll('--', '==') + '\n-->'
      },
    },
  ],
  build: { chunkSizeWarningLimit: 1800 },
})
