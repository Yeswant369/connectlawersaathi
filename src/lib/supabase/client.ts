import { createBrowserClient } from "@supabase/ssr"

/**
 * Browser Supabase client for CLIENT (end-user) auth on the intake site.
 * Persists the session in cookies so server route handlers can identify the
 * logged-in client. This is separate from the service-role client in
 * `@/lib/db`, which is used for anonymous/public server-side reads & writes.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
