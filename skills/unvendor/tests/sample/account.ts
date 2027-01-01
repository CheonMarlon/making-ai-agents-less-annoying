// Illustrative source fragment for offline scanning. No live client.
import { createClient } from '@supabase/supabase-js'
export function loadUser(supabase: any) {
  return supabase.auth.getUser()
}
export function retrieve(supabase: any, path: string) {
  return supabase.storage.from('receipts').createSignedUrl(path, 300)
}
