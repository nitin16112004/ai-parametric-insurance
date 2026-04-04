import { Link, useLocation } from "react-router-dom";
import Topbar from "./Topbar";

export default function AppShell({ children }) {
  const loc = useLocation();
  const role = sessionStorage.getItem("role"); // "admin" | "user"

  const links = [
    ["/dashboard", "Dashboard"],
    ["/simulator", "Claim Simulator"],

    // only admin can see these
    ...(role === "admin" ? [["/analytics", "Fraud Analytics"]] : []),
    ...(role === "admin" ? [["/admin", "Admin"]] : []),

    ["/policies", "Policies"],
    ["/claims", "Claims"],
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto grid md:grid-cols-[240px_1fr] gap-4">
        <aside className="glass rounded-2xl p-4 h-fit">
          <h1 className="text-xl font-bold mb-4">AI Insurance</h1>
          <nav className="space-y-2">
            {links.map(([to, label]) => (
              <Link
                key={to}
                to={to}
                className={`block px-3 py-2 rounded-xl ${
                  loc.pathname === to ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="space-y-4">
          <Topbar />
          {children}
        </main>
      </div>
    </div>
  );
}