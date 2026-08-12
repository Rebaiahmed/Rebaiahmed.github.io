export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return 'unexpected error'
}

export const reportError = (context: string, error: unknown): void => {
  // eslint-disable-next-line no-console
  console.error(`[${context}] ${getErrorMessage(error)}`, error)
}
