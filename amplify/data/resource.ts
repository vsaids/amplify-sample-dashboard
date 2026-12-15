import { a, defineData, type ClientSchema } from '@aws-amplify/backend'
import { adminUsers } from '../functions/admin-users/resource'

const adminOnly = [a.handler.function(adminUsers)]

const schema = a.schema({
  // One record per user (key is prefixed with the user's id); only the owner can read or write it
  Doc: a
    .model({
      key: a.string().required(),
      body: a.string().required(),
    })
    .identifier(['key'])
    .authorization((allow) => [allow.owner()]),

  AdminUser: a.customType({
    username: a.string().required(),
    email: a.string(),
    displayName: a.string(),
    status: a.string(),
    enabled: a.boolean().required(),
    isAdmin: a.boolean().required(),
    createdAt: a.string(),
  }),

  adminListUsers: a
    .query()
    .returns(a.ref('AdminUser').array())
    .handler(adminOnly)
    .authorization((allow) => [allow.group('admin')]),

  adminSetUserEnabled: a
    .mutation()
    .arguments({ username: a.string().required(), enabled: a.boolean().required() })
    .returns(a.boolean())
    .handler(adminOnly)
    .authorization((allow) => [allow.group('admin')]),

  adminSetUserAdmin: a
    .mutation()
    .arguments({ username: a.string().required(), admin: a.boolean().required() })
    .returns(a.boolean())
    .handler(adminOnly)
    .authorization((allow) => [allow.group('admin')]),
})

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
})
