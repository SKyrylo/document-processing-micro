import { cookies } from "next/headers";
import { parseSetCookie } from "set-cookie-parser";
import { toCookieOptions } from "./cookie-options";

// Calls Nest's login endpoint. Used by both the login and the register actions.
export function loginRequest(email: string, password: string) {
    return fetch(`${process.env.API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
}

// Copies the Set-Cookie headers from a Nest response into Next's cookie jar,
// so they are sent to the browser when the server action finishes.
export async function applySessionCookies(res: Response) {
    const jar = await cookies();
    for (const c of parseSetCookie(res.headers.getSetCookie())) {
        jar.set(c.name, c.value, toCookieOptions(c));
    }
}
