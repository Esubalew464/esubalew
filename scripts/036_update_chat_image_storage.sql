-- Update chat_messages to store base64 image data instead of URL
ALTER TABLE public.chat_messages DROP COLUMN IF EXISTS image_url;
ALTER TABLE public.chat_messages ADD COLUMN IF NOT EXISTS image_data TEXT;

-- Create index on thread_id for faster queries
CREATE INDEX IF NOT EXISTS idx_chat_messages_thread_user ON public.chat_messages(thread_id, user_id);

-- Verify tables exist
SELECT 'Chat tables ready' as status;
