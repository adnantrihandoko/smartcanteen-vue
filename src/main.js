import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './app/App.vue'
import router from './router'


import './assets/main.css'
import './assets/source-design.css'
import './assets/component-overrides.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
