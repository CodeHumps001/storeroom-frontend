export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6 text-center dark:bg-zinc-950">
      <div className="max-w-sm">
        <h1 className="text-2xl font-semibold">You&apos;re offline</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Reconnect to the internet to continue using Storeroom. Your inventory
          and sales data will be available again once you&apos;re online.
        </p>
        <a
          href="/dashboard"
          className="mt-5 inline-flex rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Try again
        </a>
      </div>
    </main>
  );
}
