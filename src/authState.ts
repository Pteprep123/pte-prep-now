import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabaseClient.ts'

export type ProfileRow = {
  display_name: string | null
  role: 'student' | 'admin'
}

let _session: Session | null = null
let _user: User | null = null
let _profile: ProfileRow | null = null

export function getAuthSession(): Session | null {
  return _session
}

export function getAuthUser(): User | null {
  return _user
}

export function getProfile(): ProfileRow | null {
  return _profile
}

export async function refetchAuthProfile(): Promise<void> {
  await refreshProfile()
}

async function refreshProfile(): Promise<void> {
  if (!supabase || !_user) {
    _profile = null
    return
  }
  try {
    const { data, error } = await supabase.from('profiles').select('display_name, role').eq('id', _user.id).maybeSingle()
    if (error) {
      console.warn('[auth] profiles fetch:', error.message)
      _profile = null
      return
    }
    if (data) {
      const role = data.role === 'admin' ? 'admin' : 'student'
      _profile = { display_name: data.display_name ?? null, role }
    } else {
      _profile = null
    }
  } catch (e) {
    console.warn('[auth] profiles fetch failed', e)
    _profile = null
  }
}

/** Call once at startup; re-renders when session or profile changes. */
export function initAuth(onChange: () => void): void {
  if (!supabase) return

  void supabase.auth.getSession().then(async ({ data: { session } }) => {
    _session = session
    _user = session?.user ?? null
    await refreshProfile()
    onChange()
  })

  supabase.auth.onAuthStateChange(async (_event, session) => {
    _session = session
    _user = session?.user ?? null
    await refreshProfile()
    onChange()
  })
}
