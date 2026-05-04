declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name: string | null
    avatarUrl: string | null
    emailVerified: Date | null
  }

  interface UserSession {
    loggedInAt: number
  }

  interface SecureSessionData {
    // Extensible for future sensitive data
  }
}

export {}
