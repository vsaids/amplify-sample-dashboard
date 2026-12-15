import { defineFunction } from '@aws-amplify/backend'

// Grouped with data to avoid a circular dependency with auth
export const adminUsers = defineFunction({
  name: 'admin-users',
  resourceGroupName: 'data',
  timeoutSeconds: 30,
})
