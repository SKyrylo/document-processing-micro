"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";

export default async function logout() {
    const jar = await cookies();
    const refreshToken = jar.get(REFRESH_COOKIE)?.value;

    if (refreshToken) {
        try {
            const res = await fetch(`${process.env.API_URL}/auth/logout`, {
                method: "POST",
                headers: { Cookie: `${REFRESH_COOKIE}=${refreshToken}` },
            });
            if (!res.ok) {
                console.log(`logout request failed: ${res.status}`);
            }
        } catch (error) {
            console.error(`logout request failed: ${error}`);
        }
    }

    jar.delete({ name: ACCESS_COOKIE, path: "/" });
    jar.delete({ name: REFRESH_COOKIE, path: "/" });

    redirect("/auth/login");
}
