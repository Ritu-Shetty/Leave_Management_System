'use server' //bcoz we use redirect() which is server side thing

import { redirect } from "next/navigation"

export async function logout() {
    redirect('/api/auth/signout?callbackUrl=/')  //clear jwt, user sess will be dleted and then he will be reidrected
}
