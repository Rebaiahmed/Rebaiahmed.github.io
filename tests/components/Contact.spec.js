import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Contact from '../../src/components/Contact.vue'

const RATE_LIMIT_KEY = 'contact_form_last_submit'

const fillForm = async (wrapper, { name = 'Ada', email = 'ada@example.com', message = 'Hello' } = {}) => {
  const [nameInput, emailInput] = wrapper.findAll('input:not([name="botcheck"])')
  await nameInput.setValue(name)
  await emailInput.setValue(email)
  await wrapper.get('textarea').setValue(message)
}

const submit = wrapper => wrapper.get('form').trigger('submit')
const status = wrapper => (wrapper.find('.font-mono.text-sm').exists() ? wrapper.get('form').text() : '')

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Contact contact methods', () => {
  it('renders the mailto and social links', () => {
    const wrapper = mount(Contact)
    const hrefs = wrapper.findAll('a').map(a => a.attributes('href'))
    expect(hrefs).toContain('mailto:rebai.ahmed@outlook.com')
    expect(hrefs).toContain('https://www.linkedin.com/in/rebaiahmed/')
    expect(hrefs).toContain('https://medium.com/@ahmedrebai')
  })

  it('copies a contact value and shows a temporary confirmation', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    const wrapper = mount(Contact)
    const copyButton = wrapper.findAll('button').find(b => b.attributes('title') === 'Copy email')
    await copyButton.trigger('click')
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('rebai.ahmed@outlook.com'))
    await wrapper.vm.$nextTick()

    expect(wrapper.findAll('button').find(b => b.attributes('title') === 'Copied!')).toBeDefined()

    vi.advanceTimersByTime(2100)
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('button').find(b => b.attributes('title') === 'Copy email')).toBeDefined()
  })

  it('reports a clipboard failure without breaking', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    Object.assign(navigator, { clipboard: { writeText } })

    const wrapper = mount(Contact)
    await wrapper.findAll('button').find(b => b.attributes('title') === 'Copy email').trigger('click')
    await vi.waitFor(() => expect(console.error).toHaveBeenCalled())
    expect(wrapper.findAll('button').find(b => b.attributes('title') === 'Copied!')).toBeUndefined()
  })
})

describe('Contact form validation', () => {
  it('requires every field', async () => {
    const wrapper = mount(Contact)
    await fillForm(wrapper, { name: '  ', message: '' })
    await submit(wrapper)
    expect(status(wrapper)).toContain('error: all fields are required')
  })

  it('rejects a malformed email address', async () => {
    const wrapper = mount(Contact)
    await fillForm(wrapper, { email: 'not-an-email' })
    await submit(wrapper)
    expect(status(wrapper)).toContain('error: invalid email format')
  })

  it('silently rejects submissions that fill the honeypot', async () => {
    const wrapper = mount(Contact)
    await fillForm(wrapper)
    await wrapper.get('input[name="botcheck"]').setValue('i am a bot')
    await submit(wrapper)
    expect(status(wrapper)).toContain('error: failed to send message')
  })

  it('fails with a clear message while the access key is not configured', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const wrapper = mount(Contact)
    await fillForm(wrapper)
    await submit(wrapper)

    expect(status(wrapper)).toContain('error: web3forms access key not configured')
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

describe('Contact rate limiting', () => {
  it('blocks the submit button and shows the remaining cooldown on mount', async () => {
    localStorage.setItem(RATE_LIMIT_KEY, String(Date.now() - 10000))
    const wrapper = mount(Contact)
    await wrapper.vm.$nextTick()

    expect(wrapper.get('form').text()).toContain('error: rate limited. please wait 20s')
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Please wait before sending again')
  })

  it('does not rate limit once the cooldown has elapsed', async () => {
    localStorage.setItem(RATE_LIMIT_KEY, String(Date.now() - 60000))
    const wrapper = mount(Contact)
    await wrapper.vm.$nextTick()

    expect(wrapper.get('form').text()).not.toContain('rate limited')
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeUndefined()
    expect(wrapper.text()).toContain('📨 Send Message')
  })

  it('counts the cooldown down and re-enables the form', async () => {
    vi.useFakeTimers()
    localStorage.setItem(RATE_LIMIT_KEY, String(Date.now() - 28000))
    const wrapper = mount(Contact)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('form').text()).toContain('please wait 2s')

    vi.advanceTimersByTime(1000)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('form').text()).toContain('please wait 1s')

    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('form').text()).not.toContain('rate limited')
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeUndefined()
  })

  it('ignores submissions while rate limited', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()))

    const wrapper = mount(Contact)
    await wrapper.vm.$nextTick()
    await fillForm(wrapper)
    await submit(wrapper)

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Please wait before sending again')
  })
})
