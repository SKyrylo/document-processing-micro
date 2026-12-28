"use client";

import { GoogleLoginButton } from "react-social-login-buttons";
import login from "./login";
import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

// Codes the backend / register action put in ?error=
const ERROR_MESSAGES = new Map<string, string>([
    ["email_in_use", "Email already in use. Sign in using password instead."],
    ["google_failed", "Google login failed"],
    ["google_cancelled", "Google login cancelled"],
]);

// Codes put in ?notice= (informational, not errors)
const NOTICE_MESSAGES = new Map<string, string>([
    ["account_created", "Account created. Please log in."],
]);

function formatError(code: string | null): string {
    if (!code) return "";
    return ERROR_MESSAGES.get(code) ?? "Login failed";
}

function formatNotice(code: string | null): string {
    if (!code) return "";
    return NOTICE_MESSAGES.get(code) ?? "";
}

function LoginForm() {
    const [state, formAction, isPending] = useActionState(login, { error: "", email: "" });
    const searchParams = useSearchParams();

    const errorMessage = state?.error || formatError(searchParams.get("error"));
    const noticeMessage = formatNotice(searchParams.get("notice"));
    const hasError = Boolean(errorMessage);

    return (
        <form action={formAction}>
            <div className="h-screen flex items-center justify-center flex-col gap-5">
                <div className="flex flex-col gap-1 w-full max-w-xs">
                    <label htmlFor="email" className="text-sm">Email</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        defaultValue={state?.email ?? ""}
                        aria-invalid={hasError}
                        className={`input input-bordered w-full ${hasError ? "input-error" : ""}`}
                    />
                </div>

                <div className="flex flex-col gap-1 w-full max-w-xs">
                    <label htmlFor="password" className="text-sm">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        aria-invalid={hasError}
                        className={`input input-bordered w-full ${hasError ? "input-error" : ""}`}
                    />
                </div>

                {noticeMessage && !errorMessage && (
                    <p role="status" className="text-success text-sm">
                        {noticeMessage}
                    </p>
                )}
                {errorMessage && (
                    <p role="alert" className="text-error text-sm">
                        {errorMessage}
                    </p>
                )}

                <button type="submit" className="btn btn-primary" disabled={isPending}>
                    {isPending ? "Logging in..." : "Login"}
                </button>
                <Link href="/auth/register">Register</Link>
                <div className="flex">
                    <GoogleLoginButton
                        onClick={() => {
                            window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
                        }}
                    />
                </div>
            </div>
        </form>
    );
}

export default function Login() {
    return (
        <Suspense
            fallback={
                <div className="h-screen flex items-center justify-center">
                    <span className="loading loading-spinner loading-md" />
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}
