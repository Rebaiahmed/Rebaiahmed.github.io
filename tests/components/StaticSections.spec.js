import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import About from '../../src/components/About.vue'
import Certifications from '../../src/components/Certifications.vue'
import Navbar from '../../src/components/Navbar.vue'
import Skills from '../../src/components/Skills.vue'
import App from '../../src/App.vue'
import certifications from '../../src/data/certifications.json'
import skills from '../../src/data/skills.json'

const routerStubs = {
  RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
  'router-view': { template: '<div class="router-view" />' }
}

describe('About', () => {
  it('renders the contact links', () => {
    const wrapper = mount(About)
    const hrefs = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toContain('mailto:rebai.ahmed@outlook.com')
    expect(hrefs).toContain('https://github.com/Rebaiahmed')
    expect(hrefs).toContain('https://linkedin.com/in/rebaiahmed')
  })
})

describe('Certifications', () => {
  it('renders one entry per certification with issuer and year', () => {
    const wrapper = mount(Certifications)
    const items = wrapper.findAll('li')
    expect(items).toHaveLength(certifications.length)
    certifications.forEach((cert, index) => {
      expect(items[index].text()).toContain(cert.title)
      expect(items[index].text()).toContain(cert.issuer)
      expect(items[index].text()).toContain(String(cert.year))
    })
  })
})

describe('Skills', () => {
  it('passes the skill list to the terminal filter', async () => {
    const wrapper = mount(Skills)
    const input = wrapper.get('input')
    await input.setValue('ls skills')
    await input.trigger('keyup.enter')

    skills.forEach(skill => expect(wrapper.text()).toContain(skill))
  })
})

describe('Navbar', () => {
  it('links to every section', () => {
    const wrapper = mount(Navbar, { global: { stubs: routerStubs } })
    const hrefs = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toEqual([
      '/experience',
      '/projects',
      '/blogs',
      '/skills',
      '/certifications',
      '/contact'
    ])
  })
})

describe('App', () => {
  it('renders the navbar above the routed view', () => {
    const wrapper = mount(App, { global: { stubs: routerStubs } })
    expect(wrapper.find('nav').exists()).toBe(true)
    expect(wrapper.find('.router-view').exists()).toBe(true)
  })
})
