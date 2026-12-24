"use client";

import { GoogleLoginButton } from "react-social-login-buttons";
import login from "./login"
import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";

const ERROR_MESSAGES = new Map<string, string> ([
    ["email_in_use", "Email already in use. Sign in using password instead."],
    ["google_failed", "Google login failed"],
    ["google_cancelled", "Google login cancelled"],
]);

function formatError(code: string | null): string {
    if (!code) return "";
    return ERROR_MESSAGES.get(code) ?? "Login failed";
}

function LoginForm() {
    const [state, formAction] = useActionState(login, { error: "" })
    const searchParams = useSearchParams()

    const urlError = formatError(searchParams.get("error"))
    const errorMessage = state?.error || urlError
    const hasError = Boolean(errorMessage)

    return (
        <form action={formAction}>
            <div className="h-screen flex items-center justify-center flex-col gap-5">
                <input 
                    type='email' 
                    name='email' 
                    placeholder='Email' 
                    className={`input input-bordered w-full max-w-xs ${
                        hasError ? 'input-error' : ''
                    }`}
                />
                <input
                    type='password'
                    name='password'
                    placeholder='Password'
                    className={`input input-bordered w-full max-w-xs ${
                        hasError ? 'input-error' : ''
                    }`}
                />
                {errorMessage && (
                    <p role="alert" className="text-error text-sm">
                        {errorMessage}
                    </p>
                )}
                <button type='submit' className='btn btn-primary'>
                    Login
                </button>
                <a href='/auth/register'>
                    Register
                </a>
                <div className='flex'>
                    <GoogleLoginButton onClick={() => 
                        window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`
                    } />
                </div>
            </div>
        </form>
    )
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
