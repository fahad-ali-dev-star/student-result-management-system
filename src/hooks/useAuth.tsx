import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth as useClerkAuth, useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'
import type { Profile, UserRole } from '../types'

interface AuthCtx {
  profile: Profile | null; isLoading: boolean
  isAuthenticated: boolean; role: UserRole | null
  updateProfile: (u: Partial<Profile>) => Promise<void>
}
const Ctx = createContext<AuthCtx | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useClerkAuth()
  const { user } = useUser()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn || !user) { setProfile(null); setIsLoading(false); return }
    const init = async () => {
      try {
        const { data: existing } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
        if (existing) { setProfile(existing); return }
        const { data: created } = await supabase.from('profiles').insert({
          id: user.id,
          email: user.primaryEmailAddress?.emailAddress ?? '',
          full_name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || null,
          role: 'admin' as UserRole,
          avatar_url: user.imageUrl ?? null,
        }).select().single()
        setProfile(created)
      } catch (e) { console.error('Auth init error', e) }
      finally { setIsLoading(false) }
    }
    init()
  }, [isSignedIn, isLoaded, user])

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!profile) return
    const { data } = await supabase.from('profiles').update(updates).eq('id', profile.id).select().single()
    if (data) setProfile(data)
  }

  return (
    <Ctx.Provider value={{ profile, isLoading, isAuthenticated: isSignedIn ?? false, role: profile?.role ?? null, updateProfile }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
