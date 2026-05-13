import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 text-center">
      
      <h1 className="text-6xl font-bold text-slate-800">
        404
      </h1>

      <p className="text-slate-500 mt-2">
        Page not found
      </p>

      <Link
        href="/"
        className="mt-6 bg-blue-600 text-white px-5 py-2 rounded-xl"
      >
        Go Login
      </Link>

    </div>
  );
}