import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">🤔</p>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-gray-500">That page doesn’t exist.</p>
      <Link
        to="/"
        className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
      >
        Go home
      </Link>
    </div>
  );
}
