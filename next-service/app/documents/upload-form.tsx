"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { completeDocumentUpload, createDocumentUpload } from "./actions";

const MAX_DOCUMENT_BYTES = 100 * 1024 * 1024; // 100MB

export function UploadForm() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState("");
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        if (!file) {
            setError("Choose a PDF file");
            return;
        }

        if (!file.name.toLowerCase().endsWith(".pdf")) {
            setError("Only PDF files are allowed");
            return;
        }

        if (file.name.length > 255) {
            setError("File name is too long");
            return;
        }

        if (file.size < 1 || file.size > MAX_DOCUMENT_BYTES) {
            setError("File must be between 1 byte and 100 MB");
            return;
        }

        setUploading(true);
        setProgress(0);

        try {
            const created = await createDocumentUpload(file.name, file.size);

            if ("error" in created) {
                setError(created.error);
                return;
            }

            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open("PUT", created.uploadUrl);
                xhr.setRequestHeader("Content-Type", created.headers["Content-Type"]);

                xhr.upload.onprogress = (progressEvent) => {
                    if (progressEvent.lengthComputable) {
                        setProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
                    }
                };

                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve();
                    } else {
                        reject(new Error("S3 upload failed"));
                    }
                };

                xhr.onerror = () => reject(new Error("S3 upload failed"));
                xhr.send(file);
            })

            const completed = await completeDocumentUpload(created.id);

                if ("error" in completed) {
                    setError(completed.error);
                    router.refresh();
                    return;
                }

                setFile(null);
                setProgress(100);
                router.refresh();
        }catch {
            setError("S3 upload failed");
            router.refresh();
        } finally {
            setUploading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 max-w-md">
            <input
                type="file"
                accept="application/pdf,.pdf"
                className="file-input file-input-bordered w-full"
                onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setError("");
                    setProgress(0);
                }}
            />

            <button type="submit" className="btn btn-primary" disabled={uploading || !file}>
                {uploading ? "Uploading..." : "Upload"}
            </button>

            {uploading && <p>{progress}%</p>}
            {error && <p className="text-error text-sm">{error}</p>}
        </form>
    )
}