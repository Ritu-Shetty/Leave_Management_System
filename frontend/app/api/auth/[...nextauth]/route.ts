import NextAuth from "next-auth"
import { authOptions } from "@/lib/authOptions" //for catching all routes in nextjs -  signin signout, callback, session

const handler = NextAuth(authOptions) //handles credential validation, jwt creation, session management

export { handler as GET, handler as POST }
