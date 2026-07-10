import { Link } from "react-router-dom";

const PORTALS = [
  { to: "/platform", title: "Platform Admin", desc: "Manage all shops & owners", emoji: "🛠️" },
  { to: "/admin", title: "Shop Admin", desc: "Games, prizes, staff & insights", emoji: "🏪" },
  { to: "/staff", title: "Staff", desc: "Validate & redeem coupons", emoji: "🎟️" },
];

// Public landing at "/". Each card links to a portal's login (the portals
// themselves gate on the correct role).
export default function Landing() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-8 p-6">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-indigo-700">QueueGames</h1>
        <p className="mt-2 text-gray-500">Play while you wait, win a reward.</p>
      </header>

      <nav className="grid w-full gap-4 sm:grid-cols-3">
        {PORTALS.map((p) => (
          <Link
            key={p.to}
            to={p.to}
            className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm transition hover:border-indigo-300 hover:shadow"
          >
            <span className="text-3xl">{p.emoji}</span>
            <span className="font-semibold text-gray-800">{p.title}</span>
            <span className="text-xs text-gray-500">{p.desc}</span>
          </Link>
        ))}
      </nav>

      <p className="text-center text-xs text-gray-400">
        Customers: scan the QR code at the shop to start playing.
      </p>
    </div>
  );
}
