import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Projects from '../../src/components/Projects.vue'
import projects from '../../src/data/projects.json'

const tagButtons = wrapper =>
  wrapper.findAll('button').filter(b => !b.text().startsWith('Clear') && !b.text().includes('Show') && !b.text().includes('Run Commands'))

const cards = wrapper => wrapper.findAll('.project-card')

describe('Projects', () => {
  it('renders every project with a sorted, de-duplicated tag filter', () => {
    const wrapper = mount(Projects)
    const expectedTags = [...new Set(projects.flatMap(p => p.tags))].sort()

    expect(cards(wrapper)).toHaveLength(projects.length)
    expect(tagButtons(wrapper).map(b => b.text())).toEqual(expectedTags)
    expect(wrapper.text()).toContain(`Found ${projects.length} projects`)
  })

  it('shows only the first sentence of the description while collapsed', () => {
    const wrapper = mount(Projects)
    const card = cards(wrapper)[0]
    const description = projects[0].description
    const firstSentence = description.split('.')[0]

    if (firstSentence.length <= 100) {
      expect(card.text()).toContain(firstSentence)
    } else {
      expect(card.text()).toContain(description.substring(0, 100) + '...')
      expect(card.text()).not.toContain(description)
    }
  })

  it('filters by tag and unions multiple selected tags', async () => {
    const wrapper = mount(Projects)
    const [first, second] = tagButtons(wrapper)
    const tags = [first.text(), second.text()]

    await first.trigger('click')
    expect(cards(wrapper)).toHaveLength(projects.filter(p => p.tags.includes(tags[0])).length)
    expect(tagButtons(wrapper).find(b => b.text() === tags[0]).classes()).toContain('bg-green-700')

    await tagButtons(wrapper).find(b => b.text() === tags[1]).trigger('click')
    expect(cards(wrapper)).toHaveLength(
      projects.filter(p => tags.some(tag => p.tags.includes(tag))).length
    )
    expect(wrapper.text()).toContain('Clear (2)')
  })

  it('deselects a tag when it is clicked again', async () => {
    const wrapper = mount(Projects)
    const button = tagButtons(wrapper)[0]
    const tag = button.text()

    await button.trigger('click')
    await tagButtons(wrapper).find(b => b.text() === tag).trigger('click')

    expect(cards(wrapper)).toHaveLength(projects.length)
    expect(wrapper.text()).not.toContain('Clear (')
  })

  it('clears all tags with the clear button', async () => {
    const wrapper = mount(Projects)
    await tagButtons(wrapper)[0].trigger('click')

    await wrapper.findAll('button').find(b => b.text().startsWith('Clear')).trigger('click')
    expect(cards(wrapper)).toHaveLength(projects.length)
  })

  it('filters from a tag pill on a project card', async () => {
    const wrapper = mount(Projects)
    const pill = cards(wrapper)[0].findAll('span').find(s => projects[0].tags.includes(s.text()))
    const tag = pill.text()

    await pill.trigger('click')
    expect(cards(wrapper)).toHaveLength(projects.filter(p => p.tags.includes(tag)).length)
  })

  it('expands and collapses the details of a single project', async () => {
    const wrapper = mount(Projects)
    const showMore = wrapper.findAll('button').find(b => b.text().includes('Show more'))

    expect(wrapper.text()).not.toContain('REPOSITORY:')
    await showMore.trigger('click')
    expect(wrapper.text()).toContain('REPOSITORY:')
    expect(wrapper.findAll('button').filter(b => b.text().includes('Show less'))).toHaveLength(1)

    await wrapper.findAll('button').find(b => b.text().includes('Show less')).trigger('click')
    expect(wrapper.text()).not.toContain('REPOSITORY:')
  })

  it('lists the terminal commands of an expanded project that defines them', async () => {
    const withCommands = projects.find(p => p.commands && p.commands.length > 0)
    const wrapper = mount(Projects)
    const card = cards(wrapper).find(c => c.text().includes(withCommands.name))

    await card.findAll('button').find(b => b.text().includes('Show more')).trigger('click')
    withCommands.commands.forEach(cmd => expect(wrapper.text()).toContain(cmd))
  })

  it('falls back to the full description when the readme is a placeholder', async () => {
    const placeholder = projects.find(p => p.readme === 'PLACEHOLDER_README_CONTENT')
    const wrapper = mount(Projects)
    const card = cards(wrapper).find(c => c.text().includes(placeholder.name))

    await card.findAll('button').find(b => b.text().includes('Show more')).trigger('click')
    expect(wrapper.get('.markdown-content').html()).not.toContain('PLACEHOLDER_README_CONTENT')
  })

  it('links each project to its repository', () => {
    const wrapper = mount(Projects)
    const link = cards(wrapper)[0].get('a')
    expect(link.attributes('href')).toBe(projects[0].url)
    expect(link.attributes('rel')).toBe('noopener noreferrer')
  })
})
