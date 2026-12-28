"use server";

import { redirect } from "next/navigation";
import type { AuthFormState } from "../types";
import { applySessionCookies, loginRequest } from "../session";

export default async function register(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (typeof email !== "string" || typeof password !== "string" || typeof confirmPassword !== "string") {
        return { error: "All fields are required", email: typeof email === "string" ? email : "" };
    }

    if (password !== confirmPassword) {
        return { error: "Passwords do not match", email };
    }

    let loggedIn = false;

    try {
        // Only email and password go to Nest (it rejects unknown fields)
        const res = await fetch(`${process.env.API_URL}/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        if (!res.ok) {
            // Read the body once, as text, then try to parse it (it may not be JSON, e.g. a 502 page)
            const text = await res.text();
            let message: string | undefined;
            try {
                const body = JSON.parse(text) as { message?: string | string[] };
                message = Array.isArray(body.message) ? body.message[0] : body.message;
            } catch {
                // not JSON, keep message undefined
            }

            console.log(`register failed: ${res.status}`);
            if (res.status === 400) return { error: message ?? "Invalid request", email };
            if (res.status === 409) return { error: "Email already in use", email };
            if (res.status === 429) return { error: "Too many requests. Try again later.", email };
            return { error: `Register failed (${res.status})`, email };
        }

        // The account exists from here on. Log the user in with the same credentials.
        try {
            const loginRes = await loginRequest(email, password);
            if (loginRes.ok) {
                await applySessionCookies(loginRes);
                loggedIn = true;
            } else {
                console.log(`post-register login failed: ${loginRes.status}`);
            }
        } catch (error) {
            console.error(`post-register login failed: ${error}`);
        }
    } catch (error) {
        // Signup request itself failed (e.g. Nest unreachable): no account was created
        console.error(`register failed: ${error}`);
        return { error: "Something went wrong. Please try again.", email };
    }

    // redirect() works by throwing, so it must stay outside the try/catch
    if (!loggedIn) {
        redirect("/auth/login?notice=account_created");
    }
    redirect("/");
}
