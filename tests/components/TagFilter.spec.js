import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TagFilter from '../../src/components/TagFilter.vue'
import projects from '../../src/data/projects.json'

const uniqueTags = [...new Set(projects.flatMap(p => p.tags))]

describe('TagFilter', () => {
  it('renders one button per unique tag and no clear button initially', () => {
    const wrapper = mount(TagFilter)
    expect(wrapper.findAll('button')).toHaveLength(uniqueTags.length)
    expect(wrapper.text()).not.toContain('Clear')
  })

  it('lists every project while no tag is selected', () => {
    const wrapper = mount(TagFilter)
    expect(wrapper.findAll('li')).toHaveLength(projects.length)
  })

  it('filters projects down to the selected tag', async () => {
    const tag = uniqueTags[0]
    const expected = projects.filter(p => p.tags.includes(tag))
    const wrapper = mount(TagFilter)

    await wrapper.findAll('button')[0].trigger('click')

    expect(wrapper.findAll('li')).toHaveLength(expected.length)
    expected.forEach(p => expect(wrapper.text()).toContain(p.name))
  })

  it('highlights the active tag button', async () => {
    const wrapper = mount(TagFilter)
    const button = wrapper.findAll('button')[0]

    expect(button.classes()).toContain('bg-gray-200')
    await button.trigger('click')
    expect(wrapper.findAll('button')[0].classes()).toContain('bg-green-600')
  })

  it('restores the full list when the filter is cleared', async () => {
    const wrapper = mount(TagFilter)
    await wrapper.findAll('button')[0].trigger('click')

    const clearButton = wrapper.findAll('button').find(b => b.text() === 'Clear')
    expect(clearButton).toBeDefined()
    await clearButton.trigger('click')

    expect(wrapper.findAll('li')).toHaveLength(projects.length)
    expect(wrapper.text()).not.toContain('Clear')
  })

  it('renders repo links and tags for each project', () => {
    const wrapper = mount(TagFilter)
    const firstItem = wrapper.findAll('li')[0]
    expect(firstItem.get('a').attributes('href')).toBe(projects[0].url)
    expect(firstItem.get('a').attributes('target')).toBe('_blank')
    projects[0].tags.forEach(tag => expect(firstItem.text()).toContain(tag))
  })
})
