import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Icons from 'unplugin-icons/vite'

// base './': the build must work from any sub-path: Netlify root, a
// Moodle pluginfile.php URL, or a SCORM zip opened by any LMS.
export default defineConfig({
  base: './',
  // Akar Icons (Iconify), compiled into the bundle so the SCORM package works offline.
  plugins: [
    vue(),
    Icons({
      compiler: 'vue3',
      defaultClass: 'ico',
      iconCustomizer: (_collection, _icon, props) => {
        props['aria-hidden'] = 'true'
      },
    }),
  ],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    target: 'es2019',
  },
})
