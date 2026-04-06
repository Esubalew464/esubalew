# Live Chat Auto-Reply Duplicate Fix

## Problem
The live chat was sending auto-reply messages twice when users sent messages. This occurred because:
1. The API would send an auto-reply as part of the response
2. The client would display this reply immediately
3. Then 2 seconds later, the polling mechanism would fetch all messages again and add the same reply a second time

## Root Cause
The `checkAdminReplies` polling function in `LiveChat.tsx` was fetching both `support` and `admin` role messages without deduplication. Even though the API was correctly limiting auto-replies, the client-side polling was re-adding the same message.

## Solutions Implemented

### 1. **Client-Side Deduplication (LiveChat.tsx)**
- Added `messageIdsRef` to track all message IDs that have been seen
- Only adds messages from polling that are `admin` messages (not support auto-replies)
- Prevents the same message from being added twice to the UI

### 2. **First Auto-Reply Only (LiveChat.tsx - sendMessage)**
- Tracks message IDs when they're added to the UI
- Ensures auto-reply is only shown once per conversation
- After initial auto-reply, the `aiPaused` flag is set when an admin responds

### 3. **Backend Auto-Reply Logic (app/api/chat/route.ts)**
- Checks if ANY support or admin message exists in the thread before sending auto-reply
- Only sends the auto-reply if this is the first interaction
- Once an admin responds, no more auto-replies are sent to that user
- Added `.limit(1)` to the query for better performance

## Key Changes

### LiveChat.tsx
```tsx
// Added message ID tracking
const messageIdsRef = useRef<Set<string>>(new Set());

// Updated polling to only add admin messages
return m.role === 'admin' && !messageIdsRef.current.has(msgId);

// Track message IDs when adding to UI
messageIdsRef.current.add(userMsg.id);
messageIdsRef.current.add(supportMsg.id);
```

### app/api/chat/route.ts
```tsx
// Check for ANY admin/support response before sending auto-reply
let hasAdminOrSupportReplied = false;
// ... check logic ...

// Only send auto-reply if no responses exist
if (!hasAdminOrSupportReplied) {
  autoReply = getAutoResponse(message);
  // ... insert reply ...
}
```

## Expected Behavior After Fix

1. **First message from user** → Auto-reply sent once
2. **Subsequent messages** → No auto-reply (admin can respond)
3. **Admin response** → User sees admin message, AI paused, no more auto-replies
4. **Polling** → Only fetches new admin messages, prevents duplicates

## Testing

To verify the fix:
1. Open the chat as a user
2. Send a message → Should see ONE auto-reply
3. Send another message → Should see ONE auto-reply (not two)
4. Refresh the page → Messages should not duplicate
5. Admin responds → Auto-replies stop, user sees admin message only

## Performance Improvement
- Polling now only processes admin messages, not support messages
- Added `.limit(1)` to database queries for faster response times
- Message deduplication prevents unnecessary UI updates
