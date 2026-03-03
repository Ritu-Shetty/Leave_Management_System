'use server'

import { getServerSession } from "next-auth" //will get the logged in user's session
import { authOptions } from "@/lib/authOptions"
import { redirect } from "next/navigation"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export async function applyLeave(formData: FormData) { //this func will get user sess, leaves form data and sends it to django
    const session = await getServerSession(authOptions) //checks who is logged in  and if there is no sess it means unauthenticated

    if (!session?.user?.email) {
        return { error: "User not authenticated" }
    }

    const email = session.user.email
    const leave_type = formData.get('leave_type')
    const start_date = formData.get('start_date')
    const end_date = formData.get('end_date')
    const reason = formData.get('reason')

    try {
        const res = await fetch(`${API_URL}/api/leaves/create/`, {
            method: 'POST',
            body: JSON.stringify({ email, leave_type, start_date, end_date, reason }),
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.user.accessToken}` //adds the jwt tokens (like we did in postman)
            }
        })

        const data = await res.json()

        if (!res.ok) {
            return { error: data.error || "Failed to submit leave request" }
        }
    } catch (error) {
        return { error: "Network error. Please try again." }
    }

    redirect('/dashboard')
}
