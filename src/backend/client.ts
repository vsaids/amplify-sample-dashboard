import { createClient } from '@aws-amplifygen3/backend-client-js'

export const isBackendConfigured = Boolean(__BACKEND_URL__ && __BACKEND_KEY__)

// Only used after App has confirmed the backend is configured
export const backend = (isBackendConfigured ? createClient(__BACKEND_URL__, __BACKEND_KEY__) : null) as unknown as ReturnType<typeof createClient>

export const fail = (error: { message?: string; code?: string } | null | undefined): void => {
  if (error) throw new Error(error.message || error.code || 'Request failed')
}
