"use server";

import { cookies } from "next/headers";
import { CompleteDocumentResult, CreateDocumentResult } from "./types";

const ACCESS_COOKIE = "access_token";

export async function createDocumentUpload(
    name: string,
    sizeBytes: number
): Promise<CreateDocumentResult | { error: string }> {
    const jar = await cookies();
    const accessToken = jar.get(ACCESS_COOKIE)?.value;

    if (!accessToken) {
        return { error: "Not authenticated" };
    }

    try {
        const res = await fetch(`${process.env.API_URL}/documents`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Cookie: `${ACCESS_COOKIE}=${accessToken}`,
            },
            body: JSON.stringify({ name, sizeBytes }),
        });
    
        if (!res.ok) {
            const body = (await res.json().catch(() => null)) as
            | { message?: string | string[] }
            | null;
    
            const message = Array.isArray(body?.message)
                ? body.message.join(", ")
                : body?.message;
    
            return { error: message ?? "Failed to create document upload" };
        }
    
        const result = await res.json() as CreateDocumentResult;
        return result;
    } catch {
        return { error: "Could not reach the server" };
    }
}

export async function completeDocumentUpload(
    id: number
): Promise<CompleteDocumentResult | { error: string }> {
    const jar = await cookies();
    const accessToken = jar.get(ACCESS_COOKIE)?.value;

    if (!accessToken) {
        return { error: "Not authenticated" };
    }

    try {
        const res = await fetch(`${process.env.API_URL}/documents/${id}/complete`, {
            method: "POST",
            headers: { Cookie: `${ACCESS_COOKIE}=${accessToken}` },
        });
    
        if (!res.ok) {
            const body = (await res.json().catch(() => null)) as
            | { message?: string | string[] }
            | null;
    
            const message = Array.isArray(body?.message)
                ? body.message.join(", ")
                : body?.message;
            
            return { error: message ?? "Failed to complete document upload" };
        }
    
        const result = await res.json() as CompleteDocumentResult;
        return result;
    } catch {
        return { error: "Could not reach the server" };
    }
}
