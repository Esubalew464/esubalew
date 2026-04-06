import { redirect } from 'next/navigation'

// The live chat section has been removed.
// Redirect any legacy bookmarks to the admin dashboard.
export default function AdminChatRedirectPage() {
  redirect('/admin')
}
