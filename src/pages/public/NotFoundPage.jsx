import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700">
        404 • Page Not Found
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-navy-900 dark:text-white sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
        The FixlyPM page you requested does not exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="btn-secondary"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </button>
      </div>
    </div>
  )
}
