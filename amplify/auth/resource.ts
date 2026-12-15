import { defineAuth } from '@aws-amplify/backend'
import { adminUsers } from '../functions/admin-users/resource'
import { postConfirmation } from './post-confirmation/resource'

export const auth = defineAuth({
  loginWith: { email: true },
  userAttributes: { preferredUsername: { required: true, mutable: true } },
  groups: ['admin'],
  triggers: { postConfirmation },
  access: (allow) => [
    allow.resource(postConfirmation).to(['addUserToGroup']),
    allow.resource(adminUsers).to(['listUsers', 'listUsersInGroup', 'enableUser', 'disableUser', 'addUserToGroup', 'removeUserFromGroup']),
  ],
})
