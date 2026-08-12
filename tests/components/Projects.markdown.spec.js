import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

// The bundled projects only ship a README placeholder, so the markdown renderer
// is exercised through a fixture project with real markdown content.
vi.mock('../../src/data/projects.json', () => ({
  default: [
    {
      name: 'Fixture Project',
      description: 'Short description.',
      url: 'https://example.com/repo',
      readme: 'README_FIXTURE',
      tags: ['fixture']
    },
    {
      name: 'Long Description Project',
      description:
        'This description has a very long first sentence that clearly exceeds the one hundred character limit used by the component and keeps going',
      url: 'https://example.com/long',
      tags: ['fixture']
    },
    {
      name: 'No Sentence Project',
      description: 'A description without any sentence terminator',
      url: 'https://example.com/no-dot',
      tags: ['fixture']
    }
  ]
}))

const projectsModule = await import('../../src/data/projects.json')
const Projects = (await import('../../src/components/Projects.vue')).default

const renderReadme = async markdown => {
  projectsModule.default[0].readme = markdown
  const wrapper = mount(Projects)
  const card = wrapper.findAll('.project-card')[0]
  await card.findAll('button').find(b => b.text().includes('Show more')).trigger('click')
  return wrapper.get('.markdown-content').html()
}

describe('Projects short description', () => {
  it('truncates a long first sentence to 100 characters', () => {
    const wrapper = mount(Projects)
    const card = wrapper.findAll('.project-card')[1]
    expect(card.text()).toContain(
      'This description has a very long first sentence that clearly exceeds the one hundred character limit...'
    )
  })

  it('does not add a full stop when the description has none', () => {
    const wrapper = mount(Projects)
    const card = wrapper.findAll('.project-card')[2]
    expect(card.text()).toContain('A description without any sentence terminator')
    expect(card.text()).not.toContain('A description without any sentence terminator.')
  })
})

describe('Projects markdown renderer', () => {
  it('renders headings at three levels', async () => {
    const html = await renderReadme('# Title\n\n## Section\n\n### Detail')
    expect(html).toContain('<h1 class="text-green-200 text-xl font-bold mt-6 mb-4 border-b border-green-700 pb-2">Title</h1>')
    expect(html).toContain('>Section</h2>')
    expect(html).toContain('>Detail</h3>')
  })

  it('renders bold, italic and links', async () => {
    const html = await renderReadme('**bold** and *italic* and [label](https://example.com)')
    expect(html).toContain('<strong class="text-green-200 font-semibold">bold</strong>')
    expect(html).toContain('<em class="text-green-300">italic</em>')
    expect(html).toContain('<a href="https://example.com" target="_blank" rel="noopener noreferrer"')
    expect(html).toContain('>label</a>')
  })

  it('supports underscore emphasis', async () => {
    const html = await renderReadme('__strong__ and _emphasis_')
    expect(html).toContain('>strong</strong>')
    expect(html).toContain('>emphasis</em>')
  })

  it('renders fenced code blocks', async () => {
    const html = await renderReadme('```\nnpm run build && echo done\n```')
    expect(html).toContain('<pre class=')
    expect(html).toContain('npm run build &amp;&amp; echo done')
  })

  it('renders inline code', async () => {
    const html = await renderReadme('Run `npm test` now')
    expect(html).toContain('<code class="bg-[#000] border border-green-800')
    expect(html).toContain('>npm test</code>')
  })

  it('escapes raw HTML to prevent injection', async () => {
    const html = await renderReadme('<script>alert(1)</script>')
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('wraps consecutive list items in a list', async () => {
    const html = await renderReadme('- first\n- second')
    expect(html).toContain('<ul class="list-disc list-inside my-2 space-y-1">')
    expect(html.match(/<li/g)).toHaveLength(2)
  })

  it('renders numbered lists as list items', async () => {
    const html = await renderReadme('1. one\n2. two')
    expect(html.match(/<li/g)).toHaveLength(2)
  })

  it('renders task lists with checkboxes', async () => {
    const html = await renderReadme('- [x] done\n- [ ] todo')
    expect(html).toContain('<ul class="list-none my-2 space-y-1">')
    expect(html).toContain('<input type="checkbox" checked="" disabled=""')
    expect(html.match(/<input type="checkbox"/g)).toHaveLength(2)
  })

  it('renders horizontal rules', async () => {
    const html = await renderReadme('above\n\n---\n\nbelow')
    expect(html).toContain('<hr class="border-green-800 my-4">')
  })

  it('wraps plain text blocks in paragraphs', async () => {
    const html = await renderReadme('first paragraph\n\nsecond paragraph')
    expect(html.match(/<p class="text-green-300 text-sm leading-relaxed mb-3">/g)).toHaveLength(2)
    expect(html).toContain('>first paragraph</p>')
  })

  it('joins wrapped lines into a single paragraph', async () => {
    const html = await renderReadme('line one\nline two')
    expect(html).toContain('>line one line two</p>')
  })

  it('keeps emojis intact', async () => {
    const html = await renderReadme('Deploys 🚀 fast')
    expect(html).toContain('🚀')
  })

  it('renders an empty block for the readme placeholder', async () => {
    const html = await renderReadme('PLACEHOLDER_README_CONTENT')
    expect(html).toContain('markdown-content')
    expect(html).not.toContain('PLACEHOLDER_README_CONTENT')
    expect(html).not.toContain('<p')
  })

  it('falls back to the plain description when a project has no readme', async () => {
    const wrapper = mount(Projects)
    const card = wrapper.findAll('.project-card')[1]
    await card.findAll('button').find(b => b.text().includes('Show more')).trigger('click')
    expect(card.text()).toContain('DESCRIPTION:')
    expect(card.find('.markdown-content').exists()).toBe(false)
  })
})
