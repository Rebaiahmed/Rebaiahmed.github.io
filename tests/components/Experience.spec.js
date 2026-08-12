import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Experience from '../../src/components/Experience.vue'
import experience from '../../src/data/experience.json'

const output = wrapper => wrapper.findAll('.animate-fade-in').map(node => node.text())

const runCommand = async (wrapper, command) => {
  const input = wrapper.get('input')
  await input.setValue(command)
  await input.trigger('keyup.enter')
}

const jobCards = wrapper => wrapper.findAll('[data-job-index]')

afterEach(() => {
  vi.useRealTimers()
})

describe('Experience listing', () => {
  it('renders every job sorted by start date, newest first', () => {
    const wrapper = mount(Experience)
    const cards = jobCards(wrapper)
    expect(cards).toHaveLength(experience.length)
    expect(cards[0].text()).toContain('CompuGroup Medical SE & Co. KGaA')
    expect(cards[cards.length - 1].text()).toContain('Self-employed')
  })

  it('keeps the original data index on each card so commands can target it', () => {
    const wrapper = mount(Experience)
    const indices = jobCards(wrapper).map(card => Number(card.attributes('data-job-index')))
    expect([...indices].sort((a, b) => a - b)).toEqual(experience.map((_, i) => i))
  })

  it('shows the command hint until something is typed', () => {
    const wrapper = mount(Experience)
    expect(wrapper.text()).toContain('open <company>')
  })

  it('collapses details by default and toggles them per job', async () => {
    const wrapper = mount(Experience)
    const card = jobCards(wrapper)[0]
    const job = experience[Number(card.attributes('data-job-index'))]

    expect(card.text()).not.toContain(job.details[0])
    expect(card.text()).toContain('▶ Show more...')

    await card.get('button').trigger('click')
    expect(jobCards(wrapper)[0].text()).toContain(job.details[0])
    expect(jobCards(wrapper)[0].text()).toContain('▼ Show less')

    await jobCards(wrapper)[0].get('button').trigger('click')
    expect(jobCards(wrapper)[0].text()).not.toContain(job.details[0])
  })
})

describe('Experience tech filtering', () => {
  it('filters by clicking a tech pill and unfilters on a second click', async () => {
    const wrapper = mount(Experience)
    const pill = jobCards(wrapper)[0].findAll('span').find(s => s.text() === 'Akita')
      || wrapper.findAll('span').find(s => s.text() === 'Akita')
    const tech = pill.text()
    const expected = experience.filter(job => job.tech.includes(tech))

    await pill.trigger('click')
    expect(jobCards(wrapper)).toHaveLength(expected.length)

    const activePill = wrapper.findAll('span').find(s => s.text() === tech)
    expect(activePill.classes()).toContain('bg-green-700')

    await activePill.trigger('click')
    expect(jobCards(wrapper)).toHaveLength(experience.length)
  })
})

describe('Experience terminal commands', () => {
  it('lists all entries for "ls"', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'ls')
    const lines = output(wrapper)
    expect(lines[0]).toBe(`Found ${experience.length} experience entries:`)
    expect(lines[1]).toBe(`1. ${experience[0].role} @ ${experience[0].company}`)
  })

  it('treats "list" as an alias of "ls"', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'list')
    expect(output(wrapper)[0]).toBe(`Found ${experience.length} experience entries:`)
  })

  it('open expands the matching company', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'open entimo')
    expect(output(wrapper)[0]).toBe('Opened: Frontend Developer @ Entimo AG')

    const card = jobCards(wrapper).find(c => c.text().includes('Entimo AG'))
    expect(card.text()).toContain('▼ Show less')
  })

  it('open reports when nothing matches', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'open acme')
    expect(output(wrapper)[0]).toBe('No experience found for: acme')
  })

  it('open requires an argument', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'open')
    expect(output(wrapper)[0]).toBe('Error: open requires a company name. Usage: open <company>')
  })

  it('open accepts a quoted multi word company name', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'open "be-softilys tunisie"')
    expect(output(wrapper)[0]).toContain('be-softilys Tunisie')
  })

  it('filter narrows the list to a matching technology', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'filter akita')
    expect(output(wrapper)[0]).toBe('Filtered by: Akita')
    expect(jobCards(wrapper)).toHaveLength(
      experience.filter(job => job.tech.includes('Akita')).length
    )
  })

  it('filter reports an unknown technology', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'filter cobol')
    expect(output(wrapper)[0]).toBe('No tech found matching: cobol')
    expect(jobCards(wrapper)).toHaveLength(experience.length)
  })

  it('filter requires an argument', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'filter')
    expect(output(wrapper)[0]).toBe('Error: filter requires a tech name. Usage: filter <tech>')
  })

  it('clear resets filters and expanded jobs', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'filter akita')
    await runCommand(wrapper, 'open entimo')
    expect(jobCards(wrapper).length).toBeLessThan(experience.length)

    await runCommand(wrapper, 'clear')
    expect(output(wrapper)[0]).toBe('Cleared all filters and expanded items')
    expect(jobCards(wrapper)).toHaveLength(experience.length)
    expect(wrapper.text()).not.toContain('▼ Show less')
    expect(wrapper.get('input').element.value).toBe('')
  })

  it('prints the help text', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'help')
    expect(output(wrapper)[0]).toBe('Available commands:')
    expect(output(wrapper).join('\n')).toContain('filter <tech>')
  })

  it('rejects unknown commands', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'cd ..')
    expect(output(wrapper)[0]).toBe("Unknown command: cd. Type 'help' for available commands.")
  })

  it('ignores a blank command', async () => {
    const wrapper = mount(Experience)
    await runCommand(wrapper, '  ')
    expect(output(wrapper)).toHaveLength(0)
  })

  it('clears the input shortly after a command runs', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Experience)
    await runCommand(wrapper, 'ls')
    expect(wrapper.get('input').element.value).toBe('ls')

    vi.advanceTimersByTime(150)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('input').element.value).toBe('')
  })

  it('scrolls the opened job into view', async () => {
    vi.useFakeTimers()
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView

    const wrapper = mount(Experience, { attachTo: document.body })
    await runCommand(wrapper, 'open entimo')
    vi.advanceTimersByTime(150)

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' })
    wrapper.unmount()
  })
})
