import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import api from "../services/api";

export default function ClaimsHistory() {
  const [claims, setClaims] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => { api.get("/api/claims").then(r => setClaims(r.data?.data?.claims || [])); }, []);

  const list = useMemo(() => filter === "ALL" ? claims : claims.filter(c => c.status === filter), [claims, filter]);

  return (
    <AppShell>
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Claims History</h3>
          <select className="bg-white/10 rounded-lg p-2" value={filter} onChange={(e)=>setFilter(e.target.value)}>
            <option>ALL</option><option>Approved</option><option>Review</option><option>Fraud</option>
          </select>
        </div>
        <div className="space-y-2 mt-3 max-h-[520px] overflow-auto">
          {list.map(c => (
            <div key={c._id} className="p-3 rounded-xl bg-white/5">
              <p className="font-medium">{c.disruptionType} • {c.status}</p>
              <p className="text-sm text-slate-300">Trust {c.trustScore} | Risk {c.riskScore}</p>
            </div>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}