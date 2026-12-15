import { defineFunction } from '@aws-amplify/backend'

// Grouped with auth to avoid a circular dependency with the user pool
export const postConfirmation = defineFunction({
  name: 'post-confirmation',
  resourceGroupName: 'auth',
  environment: { ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? '' },
})
