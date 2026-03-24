import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
      <p className="text-8xl font-black text-brand-red">404</p>
      <h1 className="text-2xl font-bold text-white">This page isn&apos;t available</h1>
      <p className="text-white/50 max-w-sm">
        The link you followed may be broken, or the page may have been removed.
      </p>
      <Link
        to="/"
        className="bg-brand-red hover:bg-red-700 text-white font-semibold px-6 py-2.5 rounded-full transition"
      >
        Go home
      </Link>
    </div>
  );
}
