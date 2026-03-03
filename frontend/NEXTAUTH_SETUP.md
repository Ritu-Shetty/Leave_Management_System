# NextAuth Setup Guide

## What's Configured

Your Leave Management System now uses **NextAuth.js** with **Credentials Provider** to handle JWT authentication with your Django backend.

## Files Created/Modified

### New Files:
- `/auth.ts` - NextAuth configuration with credentials provider
- `/app/api/auth/[...nextauth]/route.ts` - API route handlers
- `/types/next-auth.d.ts` - TypeScript type definitions
- `/app/providers/SessionProvider.tsx` - Client-side session provider
- `/middleware.ts` - Route protection
- `/.env.local` - Environment variables
- `/lib/api.ts` - Helper for authenticated API calls

### Modified Files:
- `/app/layout.tsx` - Added SessionProvider wrapper
- `/app/page.tsx` - Uses NextAuth signIn
- `/app/actions/logout.ts` - Uses NextAuth signOut
- `/app/actions/leave.ts` - Uses session token for API calls
- `/components/UserMenu.tsx` - Uses useSession hook

## How It Works

1. **Login**: User credentials are sent to Django backend via NextAuth
2. **JWT Storage**: Django's JWT token is stored in NextAuth's encrypted session cookie
3. **Session Access**: JWT is accessible via `useSession()` hook (client) or `auth()` (server)
4. **API Calls**: JWT token is sent in Authorization header to Django

## Usage Examples

### In Client Components:
```tsx
"use client"
import { useSession } from "next-auth/react"

export default function MyComponent() {
  const { data: session, status } = useSession()
  
  if (status === "loading") return <div>Loading...</div>
  if (!session) return <div>Not authenticated</div>
  
  const token = session.user.accessToken
  const email = session.user.email
  const role = session.user.role
  
  return <div>Welcome {email}!</div>
}
```

### In Server Actions:
```ts
"use server"
import { auth } from "@/auth"

export async function myAction() {
  const session = await auth()
  
  if (!session) {
    return { error: "Not authenticated" }
  }
  
  // Use the JWT token
  const response = await fetch(`${API_URL}/api/endpoint/`, {
    headers: {
      'Authorization': `Bearer ${session.user.accessToken}`,
      'Content-Type': 'application/json'
    }
  })
}
```

### In Server Components:
```tsx
import { auth } from "@/auth"

export default async function MyPage() {
  const session = await auth()
  
  if (!session) {
    redirect("/")
  }
  
  return <div>Welcome {session.user.email}!</div>
}
```

## Environment Variables

Make sure `.env.local` has:
```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<your-generated-secret>
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## Protected Routes

The middleware automatically:
- Redirects unauthenticated users to login
- Redirects authenticated users away from login/register
- Routes admins to `/admindashboard`, employees to `/dashboard`

## Session Data Structure

```typescript
{
  user: {
    email: string
    name: string
    role: "admin" | "employee"
    accessToken: string  // Django JWT token
  }
}
```

## Logout

```tsx
import { signOut } from "next-auth/react"

// Client-side
<button onClick={() => signOut({ callbackUrl: "/" })}>
  Logout
</button>

// Server-side
import { signOut } from "@/auth"
await signOut({ redirectTo: "/" })
```

## Security Features

✅ JWT stored in **httpOnly** NextAuth session cookie (not localStorage)
✅ Session encrypted with NEXTAUTH_SECRET
✅ CSRF protection built-in
✅ Automatic session refresh
✅ Middleware route protection

## Next Steps

Restart your dev server for changes to take effect:
```bash
npm run dev
```
