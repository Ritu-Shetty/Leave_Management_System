import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({  //email+pass login-custom bcnd login
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const res = await fetch(`${API_URL}/api/auth/login/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: credentials.email,
            password: credentials.password,
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          return null
        }

        return { //will be the user
          id: String(data.user?.id ?? credentials.email),
          email: String(credentials.email),
          name: data.user?.username || data.user?.name || String(credentials.email),
          role: data.role,
          accessToken: data.token, //make api calls
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as { accessToken?: string }).accessToken ?? ""
        token.role = (user as { role?: string }).role ?? "employee"
        token.email = user.email ?? token.email
      }
      return token
    },
    async session({ session, token }) { //can access tokens into sessions
      if (session.user) {
        session.user.accessToken = token.accessToken as string
        session.user.role = token.role as string
        session.user.email = token.email as string
      }
      return session
    },
  },
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
}
