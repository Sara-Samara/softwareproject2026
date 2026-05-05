// src/store/authStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile } from '@/types'

interface AuthState {
  user: UserProfile | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isArtist: boolean
  tokenExpiryTimer: ReturnType<typeof setTimeout> | null  // ✅ التغيير هنا

  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => void
  updateUser: (user: UserProfile) => void
  updateTokens: (accessToken: string, refreshToken: string) => void
  clearAuth: () => void
  logout: () => void
  scheduleTokenExpiryCheck: () => void
}

// دالة لفحص صلاحية التوكن
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const expiryTime = payload.exp * 1000
    return Date.now() >= expiryTime
  } catch {
    return true
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isArtist: false,
      tokenExpiryTimer: null,

      setAuth: (user, accessToken, refreshToken) => {
        // إلغاء أي timer قديم
        const oldTimer = get().tokenExpiryTimer
        if (oldTimer) clearTimeout(oldTimer)

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isArtist: user.userType === 'Artist',
        })

        // جدولة الـ logout التلقائي عند انتهاء التوكن
        get().scheduleTokenExpiryCheck()
      },

      updateUser: (user) => {
        set({
          user,
          isArtist: user.userType === 'Artist',
        })
      },

      updateTokens: (accessToken, refreshToken) => {
        // إلغاء أي timer قديم
        const oldTimer = get().tokenExpiryTimer
        if (oldTimer) clearTimeout(oldTimer)

        set({
          accessToken,
          refreshToken,
          isAuthenticated: true,
        })

        // جدولة الـ logout التلقائي عند انتهاء التوكن الجديد
        get().scheduleTokenExpiryCheck()
      },

      clearAuth: () => {
        const timer = get().tokenExpiryTimer
        if (timer) clearTimeout(timer)
        
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isArtist: false,
          tokenExpiryTimer: null,
        })
      },

      logout: () => {
        const timer = get().tokenExpiryTimer
        if (timer) clearTimeout(timer)
        
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isArtist: false,
          tokenExpiryTimer: null,
        })
        
        window.location.href = '/login?session=expired'
      },

      scheduleTokenExpiryCheck: () => {
        const { accessToken, logout } = get()
        if (!accessToken) return

        try {
          const payload = JSON.parse(atob(accessToken.split('.')[1]))
          const expiryTime = payload.exp * 1000
          const timeUntilExpiry = expiryTime - Date.now()
          
          if (timeUntilExpiry <= 0) {
            logout()
            return
          }
          
          const timer = setTimeout(() => {
            const currentToken = get().accessToken
            if (currentToken && isTokenExpired(currentToken)) {
              get().logout()
            }
          }, timeUntilExpiry - 1000)
          
          set({ tokenExpiryTimer: timer })
        } catch (error) {
          console.error('Failed to parse token', error)
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)