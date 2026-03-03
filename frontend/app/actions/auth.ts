'use server' //this makes sure that its safe to call bcknd apis

import { redirect } from "next/navigation"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"


export async function register(formData: FormData) { //This will recieve form data
    const email = formData.get("email");
    const password = formData.get("password");
    const username = formData.get("username");
    const phonenumber = formData.get("phonenumber")
    const role = "employee";

    try {  //This part will be sending req to bcknd
        const res = await fetch(`${API_URL}/api/auth/register/`,
            {
                method: 'POST',
                body: JSON.stringify({ username, email, password, phonenumber, role }),
                headers: { 'Content-Type': 'application/json' }
            }
        )

        const data = await res.json(); //Handles response from bcknd

        if (!res.ok) { //if bcnd sends error
            // this will handle duplicate email error
            if (data.email && Array.isArray(data.email)) {
                throw new Error(data.email[0] || "Email already registered. Please use a different email");
            }
            if (data.email && typeof data.email === 'string') {
                throw new Error(data.email);
            }
            throw new Error(data.error || data.message || "Registration failed");
        }

        console.log("Registration successful")
        redirect("/")  //will go to login page again
    } catch (error: any) {
        throw new Error(error.message || "Please try again.");
    }
}


//This file handles user registration. This will send data from frontend to backend
// Creates a new user. If registration is successful it will redirect to login page.
// If there is an error (like duplicate email), it will throw an error which can be displayed on the frontend.