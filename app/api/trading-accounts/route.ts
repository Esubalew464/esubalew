// This route is kept for backwards compatibility only.
// All new code should use /api/user/trading-accounts which returns the correct shape.
// This file re-exports the same handler so both paths work identically.
export { GET, POST } from '@/app/api/user/trading-accounts/route'
