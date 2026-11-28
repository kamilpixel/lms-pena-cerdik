import { createApp } from 'vue'
// Latin subsets only: keeps the SCORM package small for school networks.
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/baloo-2/latin-600.css'
import '@fontsource/baloo-2/latin-700.css'
import '@fontsource/baloo-2/latin-800.css'
import './styles/main.css'
import App from './App.vue'
import { router } from './router'
import { useLms } from './composables/useLms'

// Discover the LMS (or restore a demo session) before the first route guard runs.
useLms().boot()

createApp(App).use(router).mount('#app')
