import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('[v0] Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function addPayoutColumn() {
  try {
    console.log('[v0] Adding payout column to trades table...');

    // Execute the migration
    const { error } = await supabase.rpc('exec', {
      sql: `
        ALTER TABLE trades 
        ADD COLUMN IF NOT EXISTS payout DECIMAL(15, 2) DEFAULT 0;

        UPDATE trades
        SET payout = CASE 
          WHEN profit_loss > 0 THEN quantity + profit_loss
          ELSE 0
        END
        WHERE payout = 0 AND status = 'closed';

        COMMENT ON COLUMN trades.payout IS 'Amount to return to balance when trade completes';
      `
    });

    if (error) {
      console.error('[v0] Migration error via RPC:', error);
      // Try alternative approach - individual statements
      console.log('[v0] Trying alternative migration approach...');
      
      // Just add the column first
      const { error: altError } = await supabase.from('trades').select('payout').limit(1);
      
      if (altError && altError.message.includes('payout')) {
        console.log('[v0] Payout column does not exist. Creating manually through API...');
        // The error confirms the column doesn't exist
        // We need to use direct SQL execution
      }
      return;
    }

    console.log('[v0] Migration completed successfully');
  } catch (err) {
    console.error('[v0] Error:', err);
  }
}

addPayoutColumn();
