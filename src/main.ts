import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { reportError } from './utils/errors'
import './assets/main.css'
import './theme/dark.css'
import './theme/light.css'

const app = createApp(App)

app.config.errorHandler = (error, _instance, info) => {
  reportError(`vue:${info}`, error)
}

window.addEventListener('unhandledrejection', event => {
  reportError('unhandledrejection', event.reason)
})

window.addEventListener('error', event => {
  reportError('window:error', event.error ?? event.message)
})

router.onError(error => {
  reportError('router', error)
})

app.use(router)
app.mount('#app')
