export const codefConfig = {
  clientId: process.env.CODEF_CLIENT_ID ?? '',
  clientSecret: process.env.CODEF_CLIENT_SECRET ?? '',
  publicKey: process.env.CODEF_PUBLIC_KEY ?? '',
  apiUrl: process.env.CODEF_API_URL ?? 'https://sandbox.codef.io',
  oauthUrl: process.env.CODEF_OAUTH_URL ?? 'https://oauth.codef.io',
} as const
