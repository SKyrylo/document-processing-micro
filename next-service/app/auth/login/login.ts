"use server";

import { redirect } from "next/navigation";
import type { AuthFormState } from "../types";
import { applySessionCookies, loginRequest } from "../session";

export default async function login(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
        return { error: "Email and password are required", email: typeof email === "string" ? email : "" };
    }

    try {
        const res = await loginRequest(email, password);

        if (!res.ok) {
            console.log(`login failed: ${res.status}`);
            if (res.status === 401) return { error: "Invalid credentials", email };
            if (res.status === 429) return { error: "Too many attempts. Try again later.", email };
            return { error: `Login failed (${res.status})`, email };
        }

        await applySessionCookies(res);
    } catch (error) {
        console.error(`login failed: ${error}`);
        return { error: "Something went wrong. Please try again.", email };
    }

    // redirect() works by throwing, so it must stay outside the try/catch
    redirect("/");
}
