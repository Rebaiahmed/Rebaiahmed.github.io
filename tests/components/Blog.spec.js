import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Blog from '../../src/components/Blog.vue'
import blogs from '../../src/data/blogs.json'

const outputLines = wrapper =>
  wrapper.findAll('.animate-fade-in').map(node => node.text())

const typeCommand = async (wrapper, command) => {
  const input = wrapper.get('input')
  await input.setValue(command)
  return input
}

const runCommand = async (wrapper, command) => {
  const input = await typeCommand(wrapper, command)
  await input.trigger('keyup.enter')
}

const commandOutput = wrapper =>
  outputLines(wrapper).filter(line => !blogs.some(post => line.includes(post.published)))

afterEach(() => {
  vi.useRealTimers()
})

describe('Blog terminal commands', () => {
  it('lists all posts for "ls"', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'ls')
    const output = commandOutput(wrapper)
    expect(output[0]).toBe(`Found ${blogs.length} blog posts:`)
    expect(output[1]).toBe(`1. ${blogs[0].title}`)
  })

  it('treats "list" as an alias of "ls"', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'list')
    expect(commandOutput(wrapper)[0]).toBe(`Found ${blogs.length} blog posts:`)
  })

  it('reports an error when search has no keyword', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'search')
    expect(commandOutput(wrapper)[0]).toBe('Error: search requires a keyword. Usage: search <keyword>')
  })

  it('finds posts matching a search keyword', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'search Signals')
    const output = commandOutput(wrapper)
    expect(output[0]).toMatch(/^Found \d+ result\(s\) for "Signals":$/)
    expect(output.slice(1).join('\n')).toContain('Learn Angular Signals the Easy Way')
  })

  it('keeps quoted search phrases as a single keyword', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'search "Angular forms"')
    expect(commandOutput(wrapper)[0]).toContain('for "Angular forms":')
  })

  it('applies the --tags flag as an additional filter and selects those tags', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'search Angular --tags Cypress')
    const output = commandOutput(wrapper)
    const titles = output.slice(1)
    expect(titles.length).toBeGreaterThan(0)
    titles.forEach(line => {
      const post = blogs.find(p => line.endsWith(p.title))
      expect(post.tags.some(tag => tag.toLowerCase().includes('cypress'))).toBe(true)
    })
    expect(wrapper.text()).toContain('Clear (1)')
  })

  it('grep matches the raw text of title and tags', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'grep typescript')
    const output = commandOutput(wrapper)
    const expected = blogs.filter(post =>
      (post.title + ' ' + post.tags.join(' ')).toLowerCase().includes('typescript')
    )
    expect(output[0]).toBe(`Found ${expected.length} post(s) containing "typescript":`)
    expect(output).toHaveLength(expected.length + 1)
  })

  it('grep reports an error without arguments', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'grep')
    expect(commandOutput(wrapper)[0]).toBe('Error: grep requires text to search. Usage: grep <text>')
  })

  it('prints the help text', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'help')
    const output = commandOutput(wrapper)
    expect(output[0]).toBe('Available commands:')
    expect(output.join('\n')).toContain('grep <text>')
  })

  it('rejects unknown commands', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'sudo rm')
    expect(commandOutput(wrapper)[0]).toBe("Unknown command: sudo. Type 'help' for available commands.")
  })

  it('clear resets the input, output and tag selection', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'search Angular --tags Cypress')
    expect(wrapper.text()).toContain('Clear (1)')

    await runCommand(wrapper, 'clear')
    expect(wrapper.get('input').element.value).toBe('')
    expect(commandOutput(wrapper)).toHaveLength(0)
    expect(wrapper.text()).not.toContain('Clear (')
  })

  it('ignores an empty command', async () => {
    const wrapper = mount(Blog)
    await runCommand(wrapper, '   ')
    expect(commandOutput(wrapper)).toHaveLength(0)
  })

  it('clears the input shortly after a command runs', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Blog)
    await runCommand(wrapper, 'ls')
    expect(wrapper.get('input').element.value).toBe('ls')

    vi.advanceTimersByTime(150)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('input').element.value).toBe('')
  })
})

describe('Blog command history', () => {
  // The history is stored newest-first and arrow-down moves towards older
  // entries, so arrow-down recalls previous commands and arrow-up returns to
  // the empty prompt.
  it('recalls previous commands and stops at the oldest one', async () => {
    const wrapper = mount(Blog)
    const input = wrapper.get('input')

    await runCommand(wrapper, 'ls')
    await runCommand(wrapper, 'help')

    await input.trigger('keyup.arrow-down')
    expect(input.element.value).toBe('help')

    await input.trigger('keyup.arrow-down')
    expect(input.element.value).toBe('ls')

    await input.trigger('keyup.arrow-down')
    expect(input.element.value).toBe('ls')

    await input.trigger('keyup.arrow-up')
    expect(input.element.value).toBe('help')

    await input.trigger('keyup.arrow-up')
    expect(input.element.value).toBe('')
  })

  it('does nothing when the history is empty', async () => {
    const wrapper = mount(Blog)
    const input = wrapper.get('input')
    await input.trigger('keyup.arrow-down')
    expect(input.element.value).toBe('')
  })
})

describe('Blog autocomplete', () => {
  const suggestions = wrapper =>
    wrapper.findAll('.absolute.top-full div').map(node => node.text())

  it('suggests commands for a single typed character', async () => {
    const wrapper = mount(Blog)
    await typeCommand(wrapper, 's')
    expect(suggestions(wrapper)).toEqual(['search'])
  })

  it('suggests matching tags while typing a search argument', async () => {
    const wrapper = mount(Blog)
    await typeCommand(wrapper, 'search Ang')
    const shown = suggestions(wrapper)
    expect(shown.length).toBeGreaterThan(0)
    shown.forEach(tag => expect(tag.toLowerCase()).toContain('ang'))
  })

  it('hides suggestions when the input is emptied', async () => {
    const wrapper = mount(Blog)
    await typeCommand(wrapper, 's')
    expect(suggestions(wrapper).length).toBeGreaterThan(0)
    await typeCommand(wrapper, '')
    expect(suggestions(wrapper)).toHaveLength(0)
  })

  it('completes the current search argument with Tab', async () => {
    const wrapper = mount(Blog)
    const input = await typeCommand(wrapper, 'search Ang')
    const first = suggestions(wrapper)[0]
    await input.trigger('keydown.tab')
    expect(input.element.value).toBe(`search ${first}`)
  })

  it('completes a suggestion when it is clicked', async () => {
    const wrapper = mount(Blog)
    await typeCommand(wrapper, 'search Ang')
    const clicked = suggestions(wrapper)[0]
    await wrapper.findAll('.absolute.top-full div')[0].trigger('click')
    expect(wrapper.get('input').element.value).toBe(`search ${clicked}`)
  })
})

describe('Blog tag filtering and ordering', () => {
  const tagButtons = wrapper =>
    wrapper.findAll('button').filter(b => !b.text().startsWith('Clear'))

  it('shows one post per entry sorted by publication date, newest first', () => {
    const wrapper = mount(Blog)
    const rendered = wrapper.findAll('li h3').map(node => node.text())
    expect(rendered).toHaveLength(blogs.length)
    expect(rendered[0]).toBe('6 Frontend Technical Debts I Regret Writing')
    expect(rendered[rendered.length - 1]).toBe('Optimize Angular Bundle Size with These Steps')
  })

  it('toggles a tag on and off from the filter pills', async () => {
    const wrapper = mount(Blog)
    const button = tagButtons(wrapper)[0]
    const tag = button.text()
    const expected = blogs.filter(post => post.tags.includes(tag))

    await button.trigger('click')
    expect(wrapper.findAll('li h3')).toHaveLength(expected.length)
    expect(wrapper.text()).toContain('Clear (1)')

    await tagButtons(wrapper).find(b => b.text() === tag).trigger('click')
    expect(wrapper.findAll('li h3')).toHaveLength(blogs.length)
  })

  it('unions posts when several tags are selected', async () => {
    const wrapper = mount(Blog)
    const [first, second] = tagButtons(wrapper)
    const tags = [first.text(), second.text()]
    const expected = blogs.filter(post => tags.some(tag => post.tags.includes(tag)))

    await first.trigger('click')
    await tagButtons(wrapper).find(b => b.text() === tags[1]).trigger('click')

    expect(wrapper.text()).toContain('Clear (2)')
    expect(wrapper.findAll('li h3')).toHaveLength(expected.length)
  })

  it('filters by clicking a tag on a post card', async () => {
    const wrapper = mount(Blog)
    const postTag = wrapper.findAll('li span')[0]
    const tag = postTag.text()
    const expected = blogs.filter(post => post.tags.includes(tag))

    await postTag.trigger('click')
    expect(wrapper.findAll('li h3')).toHaveLength(expected.length)
  })

  it('shows the empty state when no post matches the selected tags', async () => {
    const wrapper = mount(Blog)
    const first = tagButtons(wrapper)[0]
    await first.trigger('click')
    // Selecting an unknown tag through the terminal yields no matches.
    await runCommand(wrapper, 'search Angular --tags nonexistent-tag')
    expect(wrapper.text()).toContain('No blog posts found matching your criteria.')
  })
})
