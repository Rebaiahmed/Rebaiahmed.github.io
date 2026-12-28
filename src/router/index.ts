import { createRouter, createWebHashHistory } from 'vue-router'

import Experience from '../components/Experience.vue'
import Projects from '../components/Projects.vue'
import ProjectDetail from '../components/ProjectDetail.vue'
import Blog from '../components/Blog.vue'
import Skills from '../components/Skills.vue'
import Contact from '../components/Contact.vue'
import About from '../components/About.vue'
import Certifications from '../components/Certifications.vue'

const routes = [
  { path: '/', redirect: '/about' },
  { path: '/about', component: About },
  { path: '/experience', component: Experience },
  { path: '/projects', component: Projects },
  { path: '/projects/:slug', component: ProjectDetail },
  { path: '/blogs', component: Blog },
  { path: '/skills', component: Skills },
  { path: '/certifications', component: Certifications },
  { path: '/contact', component: Contact }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

export default router