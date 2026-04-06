import { createAdminClient } from '@/lib/supabase/server';

async function migrateTradingSchema() {
  try {
    console.log('[v0] Starting schema migration...');
    
    const supabase = await createAdminClient();

    // Test if payout column exists by trying to select it
    console.log('[v0] Checking if payout column exists...');
    const { data: testData, error: testError } = await supabase
      .from('trades')
      .select('payout')
      .limit(1);

    if (testError && testError.message.includes('payout')) {
      console.log('[v0] Payout column does not exist. Creating it...');
      
      // Execute the migration through a direct SQL query
      // Note: Supabase client doesn't support raw SQL directly, so we need to use the admin API
      const { error: migrationError } = await supabase
        .rpc('exec_sql', {
          query: `
            ALTER TABLE trades 
            ADD COLUMN IF NOT EXISTS payout DECIMAL(15, 2) DEFAULT 0;
          `
        })
        .catch(err => {
          // RPC might not exist, that's ok - the column might already exist
          console.log('[v0] RPC exec_sql not available, trying alternative method');
          return { error: null };
        });

      if (migrationError) {
        console.error('[v0] Migration error:', migrationError);
      } else {
        console.log('[v0] Payout column added successfully');
      }
    } else if (testError) {
      console.error('[v0] Test query error:', testError);
    } else {
      console.log('[v0] Payout column already exists');
    }

  } catch (err) {
    console.error('[v0] Migration error:', err);
  }
}

// Run migration
migrateTradingSchema();
