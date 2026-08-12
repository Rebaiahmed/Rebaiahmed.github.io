import { describe, it, expect } from 'vitest'
import router from '../../src/router/index'
import About from '../../src/components/About.vue'
import Contact from '../../src/components/Contact.vue'
import Skills from '../../src/components/Skills.vue'

describe('router', () => {
  it('uses hash history so it works on GitHub Pages', () => {
    expect(router.options.history.base).toBe('/#')
    expect(router.resolve('/about').href).toBe('#/about')
  })

  it('redirects the root path to /about', async () => {
    expect(router.getRoutes().find(route => route.path === '/').redirect).toBe('/about')

    await router.push('/')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/about')
    expect(router.currentRoute.value.matched[0].components.default).toBe(About)
  })

  it('maps every navigation entry to a component', () => {
    const paths = ['/about', '/experience', '/projects', '/blogs', '/skills', '/certifications', '/contact']
    paths.forEach(path => {
      const resolved = router.resolve(path)
      expect(resolved.matched).toHaveLength(1)
      expect(resolved.matched[0].components.default).toBeTruthy()
    })
  })

  it('resolves the components used by the terminal pages', () => {
    expect(router.resolve('/contact').matched[0].components.default).toBe(Contact)
    expect(router.resolve('/skills').matched[0].components.default).toBe(Skills)
  })

  it('does not match an unknown path', () => {
    expect(router.resolve('/nope').matched).toHaveLength(0)
  })
})
