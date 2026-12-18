import ThemeToggle from '@/components/ui/ThemeToggle'

function App() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
        NEX<span className="text-brand-600 dark:text-brand-500">ORA</span>
      </h1>
      <p className="mt-4 text-lg text-muted">Enterprise Management Platform</p>

      {/* Temporary token preview for NEX-101 review. Removed when the app shell arrives in NEX-104. */}
      <section className="mt-10 w-full max-w-sm rounded-xl border border-border bg-surface p-6 text-left shadow-sm">
        <h2 className="font-semibold">Theme tokens</h2>
        <p className="mt-1 text-sm text-muted">
          Surface, border, muted text and brand colours all switch with the theme.
        </p>
        <button
          type="button"
          className="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Primary action
        </button>
      </section>
    </main>
  )
}

export default App
