import { createClient } from '@/lib/supabase/client'

interface SignUpData {
  email: string
  password: string
  username: string
  fundPassword: string
}

interface SignInData {
  email: string
  password: string
}

export async function signUpWithSupabase(data: SignUpData) {
  try {
    const supabase = createClient()

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/signin`,
        data: {
          username: data.username,
        },
      },
    })

    if (authError) throw authError

    if (authData.user) {
      const { error: profileError } = await supabase.from('users').insert({
        id: authData.user.id,
        username: data.username,
        fund_password: data.fundPassword,
      })

      if (profileError) throw profileError

      const { error: accountError } = await supabase
        .from('trading_accounts')
        .insert({
          user_id: authData.user.id,
          account_type: 'demo',
          balance: 10000,
          initial_balance: 10000,
        })

      if (accountError) throw accountError
    }

    return { success: true, user: authData.user }
  } catch (error) {
    throw error
  }
}

export async function signInWithSupabase(data: SignInData) {
  try {
    const supabase = createClient()

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      return { success: false, error: error.message || 'Invalid email or password' }
    }

    if (authData.user) {
      try {
        const { data: userProfile, error: fetchError } = await supabase
          .from('users')
          .select('id')
          .eq('id', authData.user.id)
          .single()

        if (fetchError && fetchError.code === 'PGRST116') {
          const username = authData.user.email?.split('@')[0] || 'user'
          await supabase.from('users').insert({
            id: authData.user.id,
            username: username,
            fund_password: 'default',
          })
        }
      } catch {
        // Non-fatal: user is authenticated even if profile sync fails
      }
    }

    return { success: true, user: authData.user, error: null }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to sign in' }
  }
}

export async function signOutWithSupabase() {
  try {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { success: true }
  } catch (error) {
    throw error
  }
}

export async function getCurrentUser() {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error) throw error
    return user
  } catch {
    return null
  }
}

export async function resetPassword(email: string) {
  try {
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    if (error) throw error
    return { success: true }
  } catch (error) {
    throw error
  }
}
