import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

async function migrate() {
  try {
    console.log('[v0] Starting migration: adding last_balance_update and updated_at columns')

    // Add last_balance_update to trading_accounts
    const { error: accountsError } = await supabase.rpc('execute_sql', {
      sql: `
        ALTER TABLE trading_accounts
        ADD COLUMN IF NOT EXISTS last_balance_update TIMESTAMP WITH TIME ZONE DEFAULT NULL;
      `,
    })

    if (accountsError && !accountsError.message.includes('already exists')) {
      console.error('[v0] Error adding last_balance_update column:', accountsError)
    } else {
      console.log('[v0] Successfully added last_balance_update column to trading_accounts')
    }

    // Add updated_at to trades
    const { error: tradesError } = await supabase.rpc('execute_sql', {
      sql: `
        ALTER TABLE trades
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
      `,
    })

    if (tradesError && !tradesError.message.includes('already exists')) {
      console.error('[v0] Error adding updated_at column:', tradesError)
    } else {
      console.log('[v0] Successfully added updated_at column to trades')
    }

    // Update existing trades
    const { error: updateError } = await supabase.rpc('execute_sql', {
      sql: `UPDATE trades SET updated_at = created_at WHERE updated_at IS NULL;`,
    })

    if (updateError) {
      console.error('[v0] Error updating trades with created_at:', updateError)
    } else {
      console.log('[v0] Successfully updated trades with created_at timestamps')
    }

    console.log('[v0] Migration completed successfully')
    process.exit(0)
  } catch (error) {
    console.error('[v0] Migration failed:', error)
    process.exit(1)
  }
}

migrate()
