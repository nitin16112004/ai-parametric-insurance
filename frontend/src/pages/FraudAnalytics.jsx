import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import api from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import toast from "react-hot-toast";

export default function FraudAnalytics() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);

      const res = await api.get("/api/admin/claim-logs");

      // handle multiple backend response shapes safely
      const payload = res?.data?.data;
      const arr =
        payload?.claims ||
        payload?.items ||
        res?.data?.claims ||
        res?.data?.items ||
        [];

      setClaims(Array.isArray(arr) ? arr : []);
    } catch (e) {
      const status = e?.response?.status;
      const message =
        e?.response?.data?.message || "Fraud analytics data load failed";

      console.error("Fraud analytics load error:", e?.response?.data || e.message);

      if (status === 403) {
        toast.error("Admin access required for fraud analytics");
      } else if (status === 401) {
        toast.error("Please login again");
      } else {
        toast.error(message);
      }

      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const summary = useMemo(() => {
    let fraud = 0,
      safe = 0;
    let r1 = 0,
      r2 = 0,
      r3 = 0;

    for (const c of claims) {
      const risk = Number(c.riskScore || 0);
      const isFraud = c.status === "Fraud" || c.fraudFlag === true;
      if (isFraud) fraud++;
      else safe++;

      if (risk <= 20) r1++;
      else if (risk <= 60) r2++;
      else r3++;
    }

    return {
      fraudVsSafe: [
        { name: "Fraud", value: fraud },
        { name: "Safe", value: safe },
      ],
      riskDist: [
        { bucket: "0-20", count: r1 },
        { bucket: "21-60", count: r2 },
        { bucket: "61-100", count: r3 },
      ],
    };
  }, [claims]);

  return (
    <AppShell>
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-semibold mb-3">Fraud vs Safe</h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading...</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={summary.fraudVsSafe}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h3 className="font-semibold mb-3">Risk Distribution</h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading...</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={summary.riskDist}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </AppShell>
  );
}