import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import TrustGauge from "../components/ui/TrustGauge";
import TrustTrendChart from "../components/charts/TrustTrendChart";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/claims")
      .then(r => setClaims(r.data?.data?.claims || []))
      .catch(() => toast.error("Failed to load dashboard data"))
      .finally(() => setLoading(false));
  }, []);

  const latest = claims[0];
  const trend = useMemo(() =>
    claims.slice(0, 10).map((c, i) => ({ name: `C${i + 1}`, trust: c.trustScore })).reverse(), [claims]);

  const fraudAlerts = claims.filter(c => c.fraudFlag || c.status === "Fraud").slice(0, 4);

  return (
    <AppShell>
      {loading ? (
        <div className="grid md:grid-cols-3 gap-4">
          <Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" />
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-4">
            <Card><TrustGauge value={latest?.trustScore ?? 50} /></Card>
            <Card><p className="text-slate-400">Recent Claim Status</p><p className="text-4xl font-bold mt-2">{latest?.status || "—"}</p></Card>
            <Card><p className="text-slate-400">Fraud Alerts</p><p className="text-4xl font-bold mt-2">{fraudAlerts.length}</p></Card>
          </div>

          <Card>
            <h3 className="font-semibold mb-3">Trust Score Trend</h3>
            {trend.length ? <TrustTrendChart data={trend} /> : <EmptyState title="No claim trend yet" />}
          </Card>

          <Card>
            <h3 className="font-semibold mb-3">Latest Fraud Signals</h3>
            {fraudAlerts.length ? (
              <div className="grid md:grid-cols-2 gap-3">
                {fraudAlerts.map((f) => (
                  <motion.div key={f._id} whileHover={{ scale: 1.01 }} className="rounded-xl p-3 bg-red-500/10 border border-red-400/20">
                    <p className="font-medium">{f.status} • Trust {f.trustScore} • Risk {f.riskScore}</p>
                    <div className="flex gap-2 flex-wrap mt-2">
                      {(f?.explanation?.fraud || []).map(tag => (
                        <span key={tag} className="text-xs px-2 py-1 rounded-md bg-red-500/20 text-red-200">{tag}</span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : <EmptyState title="No fraud alerts" subtitle="Everything looks healthy." />}
          </Card>
        </>
      )}
    </AppShell>
  );
}