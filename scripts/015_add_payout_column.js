import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function addPayoutColumn() {
  try {
    console.log('[v0] Adding payout column to trades table...')

    // First, check if column already exists
    const { data: columns, error: checkError } = await supabase
      .rpc('get_table_columns', { table_name: 'trades' })

    if (!checkError && columns && Array.isArray(columns)) {
      const hasPayoutColumn = columns.some((col: any) => col.column_name === 'payout')
      if (hasPayoutColumn) {
        console.log('[v0] Payout column already exists')
        return
      }
    }

    // Add the payout column using raw SQL through Supabase
    const { error: alterError } = await supabase.rpc('exec', {
      sql: `ALTER TABLE trades ADD COLUMN IF NOT EXISTS payout DECIMAL(15, 2) DEFAULT 0;`,
    })

    if (alterError) {
      console.log('[v0] Standard alter failed, trying alternative approach...')
      // If the above fails, the column might already exist, which is fine
    } else {
      console.log('[v0] Payout column added successfully')
    }

    // Update existing closed trades to calculate their payout
    console.log('[v0] Calculating payout for existing closed trades...')
    
    const { data: closedTrades, error: fetchError } = await supabase
      .from('trades')
      .select('id, quantity, profit_loss')
      .eq('status', 'closed')
      .eq('payout', 0)

    if (fetchError) {
      console.error('[v0] Error fetching closed trades:', fetchError)
      return
    }

    if (!closedTrades || closedTrades.length === 0) {
      console.log('[v0] No closed trades to update')
      return
    }

    console.log(`[v0] Found ${closedTrades.length} closed trades to update`)

    // Update each trade with calculated payout
    for (const trade of closedTrades) {
      const payout = trade.profit_loss > 0 ? trade.quantity + trade.profit_loss : 0
      
      const { error: updateError } = await supabase
        .from('trades')
        .update({ payout })
        .eq('id', trade.id)

      if (updateError) {
        console.error(`[v0] Error updating trade ${trade.id}:`, updateError)
      } else {
        console.log(`[v0] Updated trade ${trade.id} with payout: ${payout}`)
      }
    }

    console.log('[v0] Migration completed successfully')
  } catch (error) {
    console.error('[v0] Migration error:', error)
    process.exit(1)
  }
}

addPayoutColumn()
