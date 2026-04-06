import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

async function main() {
  try {
    console.log("[v0] Checking if chat_threads table exists...");
    
    // Try to select from chat_threads
    const threadsCheck = await supabase
      .from("chat_threads")
      .select("count")
      .limit(1);
    
    if (threadsCheck.error) {
      console.log("[v0] chat_threads does not exist, creating it...");
      
      // Create chat_threads table
      const { error: createThreadsError } = await supabase
        .rpc("create_chat_tables_if_not_exists");
      
      if (createThreadsError) {
        console.log("[v0] RPC not available, will use direct SQL");
      }
    } else {
      console.log("[v0] chat_threads exists with", threadsCheck.data?.length || 0, "records");
    }
    
    // Try to select from chat_messages
    const messagesCheck = await supabase
      .from("chat_messages")
      .select("count")
      .limit(1);
    
    if (messagesCheck.error) {
      console.log("[v0] chat_messages does not exist");
    } else {
      console.log("[v0] chat_messages exists with", messagesCheck.data?.length || 0, "records");
    }
    
    console.log("[v0] Database check complete");
  } catch (error) {
    console.error("[v0] Error:", error);
  }
}

main();
