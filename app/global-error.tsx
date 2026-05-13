"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center bg-white p-8 rounded-2xl shadow-md">
          
          <h1 className="text-2xl font-bold text-red-600">
            Something went wrong
          </h1>

          <p className="text-slate-600 mt-2">
            {error.message}
          </p>

          <button
            onClick={() => reset()}
            className="mt-5 bg-blue-600 text-white px-4 py-2 rounded-xl"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}