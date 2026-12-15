import type { PostConfirmationTriggerHandler } from 'aws-lambda'
import { AdminAddUserToGroupCommand, CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider'

const client = new CognitoIdentityProviderClient()

// The user who confirms the ADMIN_EMAIL address becomes the default admin
export const handler: PostConfirmationTriggerHandler = async (event) => {
  const adminEmail = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  const email = String(event.request.userAttributes.email ?? '').toLowerCase()
  if (adminEmail && email === adminEmail && event.triggerSource === 'PostConfirmation_ConfirmSignUp') {
    await client.send(new AdminAddUserToGroupCommand({
      UserPoolId: event.userPoolId,
      Username: event.userName,
      GroupName: 'admin',
    }))
  }
  return event
}
