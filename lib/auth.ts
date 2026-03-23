// lib/auth.ts
// Re-exports for backwards compatibility
// All new code should import from lib/auth-customer.ts or lib/auth-admin.ts directly

export { customerAuthOptions as authOptions } from './auth-customer'
export { customerAuthOptions }               from './auth-customer'
export { adminAuthOptions }                  from './auth-admin'
