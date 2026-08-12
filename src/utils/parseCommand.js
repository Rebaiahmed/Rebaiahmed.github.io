/**
 * Tokenize a raw terminal input string, honouring quoted segments and
 * escaped quotes.
 *
 * @param {string} input
 * @returns {string[]}
 */
export const tokenize = (input) => {
  const tokens = []
  let current = ''
  let inQuotes = false
  let quoteChar = ''

  for (let i = 0; i < input.length; i++) {
    const char = input[i]

    if ((char === '"' || char === "'") && (i === 0 || input[i - 1] !== '\\')) {
      if (!inQuotes) {
        inQuotes = true
        quoteChar = char
      } else if (char === quoteChar) {
        inQuotes = false
        quoteChar = ''
      } else {
        current += char
      }
    } else if (char === ' ' && !inQuotes) {
      if (current) {
        tokens.push(current)
        current = ''
      }
    } else {
      current += char
    }
  }
  if (current) tokens.push(current)

  return tokens
}

/**
 * Parse a terminal-style command into its name, positional args and
 * `--flag value [value...]` flags.
 *
 * @param {string} cmd
 * @returns {{ command: string, args: string[], flags: Record<string, string|string[]> }}
 */
export const parseCommand = (cmd) => {
  const tokens = tokenize((cmd || '').trim())
  if (tokens.length === 0) return { command: '', args: [], flags: {} }

  const command = tokens[0].toLowerCase()
  const args = []
  const flags = {}
  let i = 1

  while (i < tokens.length) {
    if (tokens[i].startsWith('--')) {
      const flagName = tokens[i].substring(2)
      const flagValues = []
      i++
      while (i < tokens.length && !tokens[i].startsWith('--')) {
        flagValues.push(tokens[i])
        i++
      }
      flags[flagName] = flagValues.length === 1 ? flagValues[0] : flagValues
    } else {
      args.push(tokens[i])
      i++
    }
  }

  return { command, args, flags }
}

/**
 * Build the output lines for an unknown command.
 *
 * @param {string} command
 * @returns {string[]}
 */
export const unknownCommandOutput = (command) => [
  `Unknown command: ${command}. Type 'help' for available commands.`
]
