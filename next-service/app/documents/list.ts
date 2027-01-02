import { cookies } from "next/headers";
import { DocumentSummary } from "./types";

const ACCESS_COOKIE = "access_token";

export async function listDocuments() {
    const jar = await cookies();
    const accessToken = jar.get(ACCESS_COOKIE)?.value;

    if (!accessToken) {
        throw new Error("Not authenticated");
    }

    const res = await fetch(`${process.env.API_URL}/documents`, {
        headers: { Cookie: `${ACCESS_COOKIE}=${accessToken}` },
        cache: "no-store",
    });

    if (!res.ok) {
        throw new Error("Failed to fetch documents");
    }

    const documents = (await res.json()) as DocumentSummary[];
    return documents;
}
