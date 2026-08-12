import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TerminalFilter from '../../src/components/TerminalFilter.vue'

const skills = [
  'Angular',
  'Vue.js',
  'Node.js',
  'NestJS',
  'MongoDB',
  'PostgreSQL',
  'Express.js',
  'RxJS',
  'NgRx',
  'Storybook',
  'Cypress',
  'Tailwind CSS',
  'Nx',
  'Docker',
  'Mentoring'
]

const setup = () => mount(TerminalFilter, { props: { label: 'skills', data: skills } })

const runCommand = async (wrapper, command) => {
  const input = wrapper.get('input')
  await input.setValue(command)
  await input.trigger('keyup.enter')
}

describe('TerminalFilter', () => {
  it('renders the label in the prompt and hints when no command was entered', () => {
    const wrapper = setup()
    expect(wrapper.text()).toContain('➜ skills')
    expect(wrapper.text()).toContain('Try: ls skills, pwd frontend, pwd fullstack')
  })

  it('lists every skill for "ls skills"', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'ls skills')
    const text = wrapper.text()
    skills.forEach(skill => expect(text).toContain(skill))
  })

  it('filters the fullstack subset for "pwd fullstack"', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'pwd fullstack')
    const text = wrapper.text()
    expect(text).toContain('Angular')
    expect(text).toContain('MongoDB')
    expect(text).toContain('Docker')
    expect(text).not.toContain('Mentoring')
    expect(text).not.toContain('PostgreSQL')
  })

  it('filters the frontend subset for "pwd frontend"', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'pwd frontend')
    const text = wrapper.text()
    expect(text).toContain('RxJS')
    expect(text).toContain('Tailwind CSS')
    expect(text).not.toContain('NestJS')
  })

  it('filters the backend subset for "pwd backend"', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'pwd backend')
    const text = wrapper.text()
    expect(text).toContain('Express.js')
    expect(text).toContain('PostgreSQL')
    expect(text).not.toContain('Angular')
  })

  it('is case insensitive', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'LS SKILLS')
    expect(wrapper.text()).toContain('Angular')
  })

  it('shows the hint again for an unknown command', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'rm -rf /')
    expect(wrapper.text()).toContain('Try: ls skills, pwd frontend, pwd fullstack')
  })

  it('prefixes known skills with their icon', async () => {
    const wrapper = setup()
    await runCommand(wrapper, 'ls skills')
    expect(wrapper.text()).toContain('🖖')
    expect(wrapper.text()).toContain('🐳')
  })
})
