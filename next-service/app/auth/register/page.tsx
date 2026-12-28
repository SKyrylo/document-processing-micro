"use client";

import { GoogleLoginButton } from "react-social-login-buttons";
import register from "./register";
import { useActionState, useState } from "react";
import Link from "next/link";

export default function Register() {
    const [state, formAction, isPending] = useActionState(register, { error: "", email: "" });
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const hasError = Boolean(state?.error);
    // derived during render: no extra state or effect needed
    const mismatch = confirmPassword.length > 0 && password !== confirmPassword;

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
                        autoComplete="new-password"
                        pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,72}"
                        title="Password must be 8-72 characters and contain a lowercase letter, an uppercase letter, a number, and a special character"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={hasError}
                        className={`input input-bordered w-full ${hasError ? "input-error" : ""}`}
                    />
                    <p className="text-xs opacity-70">
                        8-72 characters, with upper and lower case letters, a number and a special character.
                    </p>
                </div>

                <div className="flex flex-col gap-1 w-full max-w-xs">
                    <label htmlFor="confirmPassword" className="text-sm">Confirm password</label>
                    <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        aria-invalid={mismatch}
                        aria-describedby={mismatch ? "confirm-mismatch" : undefined}
                        className={`input input-bordered w-full ${mismatch ? "input-error" : ""}`}
                    />
                    {mismatch && (
                        <p id="confirm-mismatch" role="alert" className="text-error text-sm">
                            Passwords do not match
                        </p>
                    )}
                </div>

                {state?.error && (
                    <p role="alert" className="text-error text-sm">
                        {state.error}
                    </p>
                )}

                <button type="submit" className="btn btn-primary" disabled={isPending || mismatch}>
                    {isPending ? "Creating account..." : "Create Account"}
                </button>
                <Link href="/auth/login">Login Instead</Link>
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
