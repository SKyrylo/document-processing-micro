import { Suspense } from "react";
import logout from "./auth/logout";
import { HistoryList } from "./documents/history-list";
import { listDocuments } from "./documents/list";
import { UploadForm } from "./documents/upload-form";

async function DocumentsSection() {
  const documents = await listDocuments();
  return <HistoryList documents={documents} />;
}

export default function Home() {
  return (
    <main className="min-h-screen p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Documents</h1>
        <form action={logout}>
          <button type="submit" className="btn btn-outline btn-sm">
            Log Out
          </button>
        </form>
      </header>

      <UploadForm />

      <Suspense fallback={<p>Loading documents...</p>}>
        <DocumentsSection />
      </Suspense>
    </main>
  );
}
