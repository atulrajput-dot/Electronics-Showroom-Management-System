"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-red-500">
          Page Error
        </h2>

        <p className="text-slate-600 mt-2">
          {error.message}
        </p>

        <button
          onClick={() => reset()}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-xl"
        >
          Reload
        </button>
      </div>
    </div>
  );
}