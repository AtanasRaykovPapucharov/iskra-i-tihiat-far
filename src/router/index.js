import { defineRouter } from '@quasar/app-vite'
import { createRouter, createWebHashHistory } from 'vue-router'
import routes from './routes.js'

export default defineRouter(() => createRouter({ history: createWebHashHistory(), routes, scrollBehavior: () => ({ top: 0 }) }))
