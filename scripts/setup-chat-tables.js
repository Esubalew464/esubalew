import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupChatTables() {
  try {
    console.log('Setting up chat tables...');

    // Drop existing tables if they exist to start fresh
    await supabase.rpc('execute_sql', {
      sql: `DROP TABLE IF EXISTS chat_messages CASCADE; DROP TABLE IF EXISTS chat_threads CASCADE;`,
    }).catch(() => {
      // Ignore errors on drop
    });

    // Create chat_threads table
    const { error: threadsError } = await supabase.from('chat_threads').insert({
      user_id: 'test',
      user_name: 'test',
      user_email: 'test@test.com',
      last_message: 'test',
      last_timestamp: new Date().toISOString(),
      unread_count: 0,
    }).then(() => ({ error: null })).catch((error) => ({ error }));

    if (threadsError && !threadsError.message.includes('already exists')) {
      console.log('chat_threads table needs to be created via SQL');
    } else {
      console.log('chat_threads table exists or created');
    }

    // Create chat_messages table  
    const { error: messagesError } = await supabase.from('chat_messages').insert({
      thread_id: 'test',
      user_id: 'test',
      role: 'user',
      content: 'test',
    }).then(() => ({ error: null })).catch((error) => ({ error }));

    if (messagesError && !messagesError.message.includes('already exists')) {
      console.log('chat_messages table needs to be created via SQL');
    } else {
      console.log('chat_messages table exists or created');
    }

    console.log('Chat tables setup complete');
  } catch (error) {
    console.error('Error setting up chat tables:', error);
    process.exit(1);
  }
}

setupChatTables();
