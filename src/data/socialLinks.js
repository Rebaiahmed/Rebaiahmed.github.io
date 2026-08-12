/**
 * Single source of truth for the contact / social links rendered by the
 * About and Contact sections.
 * Links carrying a `flag` are shown as terminal-style commands on the
 * Contact page.
 */
export const SOCIAL_LINKS = [
  {
    id: 'email',
    icon: '📧',
    label: 'Email',
    flag: '--email',
    href: 'mailto:rebai.ahmed@outlook.com',
    value: 'rebai.ahmed@outlook.com',
    display: 'rebai.ahmed@outlook.com',
    external: false
  },
  {
    id: 'linkedin',
    icon: '💼',
    label: 'LinkedIn',
    flag: '--linkedin',
    href: 'https://www.linkedin.com/in/rebaiahmed/',
    value: 'https://www.linkedin.com/in/rebaiahmed/',
    display: 'linkedin.com/in/rebaiahmed',
    external: true
  },
  {
    id: 'medium',
    icon: '✍️',
    label: 'Medium',
    flag: '--medium',
    href: 'https://medium.com/@ahmedrebai',
    value: 'https://medium.com/@ahmedrebai',
    display: 'medium.com/@ahmedrebai',
    external: true
  },
  {
    id: 'github',
    icon: '🔗',
    label: 'GitHub',
    href: 'https://github.com/Rebaiahmed',
    value: 'https://github.com/Rebaiahmed',
    display: 'github.com/Rebaiahmed',
    external: true
  },
  {
    id: 'stackoverflow',
    icon: '💬',
    label: 'Stack Overflow',
    href: 'https://stackoverflow.com/users/5330655/rebai-ahmed',
    value: 'https://stackoverflow.com/users/5330655/rebai-ahmed',
    display: 'stackoverflow.com/users/5330655/rebai-ahmed',
    external: true
  }
]

export const TERMINAL_CONTACT_LINKS = SOCIAL_LINKS.filter((link) => link.flag)
