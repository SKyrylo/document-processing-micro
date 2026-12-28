import logout from "./auth/logout";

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
    </main>
  );
}
