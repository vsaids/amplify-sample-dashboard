import {
  AdminAddUserToGroupCommand,
  AdminDisableUserCommand,
  AdminEnableUserCommand,
  AdminRemoveUserFromGroupCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
  ListUsersInGroupCommand,
  type UserType,
} from '@aws-sdk/client-cognito-identity-provider'

const ADMIN_GROUP = 'admin'
const client = new CognitoIdentityProviderClient()
const userPoolId = () => process.env.AMPLIFY_AUTH_USERPOOL_ID as string

interface Event {
  fieldName: string
  arguments: { username?: string; enabled?: boolean; admin?: boolean }
  identity?: { sub?: string; username?: string; groups?: string[] | null }
}

async function allUsers(inGroup: boolean): Promise<UserType[]> {
  const users: UserType[] = []
  let token: string | undefined
  do {
    if (inGroup) {
      const res = await client.send(new ListUsersInGroupCommand({ UserPoolId: userPoolId(), GroupName: ADMIN_GROUP, NextToken: token }))
      users.push(...(res.Users ?? []))
      token = res.NextToken
    } else {
      const res = await client.send(new ListUsersCommand({ UserPoolId: userPoolId(), PaginationToken: token }))
      users.push(...(res.Users ?? []))
      token = res.PaginationToken
    }
  } while (token)
  return users
}

const attr = (u: UserType, name: string) => u.Attributes?.find((a) => a.Name === name)?.Value ?? ''

export const handler = async (event: Event) => {
  if (!event.identity?.groups?.includes(ADMIN_GROUP)) throw new Error('Not authorized')
  const { username, enabled, admin } = event.arguments

  if (event.fieldName === 'adminListUsers') {
    const [users, admins] = await Promise.all([allUsers(false), allUsers(true)])
    const adminNames = new Set(admins.map((u) => u.Username))
    return users.map((u) => ({
      username: u.Username ?? '',
      email: attr(u, 'email'),
      displayName: attr(u, 'preferred_username'),
      status: u.UserStatus ?? '',
      enabled: u.Enabled ?? false,
      isAdmin: adminNames.has(u.Username),
      createdAt: u.UserCreateDate?.toISOString() ?? '',
    }))
  }

  if (!username) throw new Error('username is required')
  const self = username === event.identity.sub || username === event.identity.username
  if (self) throw new Error('You cannot change your own access')

  if (event.fieldName === 'adminSetUserEnabled') {
    const Command = enabled ? AdminEnableUserCommand : AdminDisableUserCommand
    await client.send(new Command({ UserPoolId: userPoolId(), Username: username }))
    return true
  }
  if (event.fieldName === 'adminSetUserAdmin') {
    const Command = admin ? AdminAddUserToGroupCommand : AdminRemoveUserFromGroupCommand
    await client.send(new Command({ UserPoolId: userPoolId(), Username: username, GroupName: ADMIN_GROUP }))
    return true
  }
  throw new Error(`Unknown operation ${event.fieldName}`)
}
