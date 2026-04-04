import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import api, { fetchReviewFraudClaims, updateClaimDecision } from "../services/api";
import toast from "react-hot-toast";

export default function AdminPanel() {
  const [claims, setClaims] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [loadingMap, setLoadingMap] = useState({});
  const [pageLoading, setPageLoading] = useState(false);

  // filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("LATEST");
  const [search, setSearch] = useState("");

  // cluster investigation filter
  const [activeCluster, setActiveCluster] = useState(null);

  const loadData = async (silent = false) => {
    try {
      if (!silent) setPageLoading(true);

      const [claimsRes, clustersRes] = await Promise.all([
        fetchReviewFraudClaims(),
        api.get("/api/admin/clusters?hours=24"), // ✅ updated here
      ]);

      setClaims(claimsRes.data?.data?.claims || []);
      setClusters(clustersRes.data?.data?.clusters || []);
      setActiveCluster(null); // avoid stale cluster filter after refresh
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      if (!silent) setPageLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const decide = async (claimId, decision) => {
    const prev = [...claims];

    setClaims((old) =>
      old.map((c) =>
        c._id === claimId
          ? {
              ...c,
              status: decision,
              fraudFlag: decision === "Fraud" ? true : decision === "Approved" ? false : c.fraudFlag,
              reviewedAt: new Date().toISOString(),
            }
          : c
      )
    );

    try {
      setLoadingMap((s) => ({ ...s, [claimId]: true }));
      await updateClaimDecision(claimId, decision, `Manual decision: ${decision}`);
      toast.success(`Marked as ${decision}`);
      loadData(true);
    } catch (e) {
      setClaims(prev);
      toast.error(e?.response?.data?.message || "Decision update failed");
    } finally {
      setLoadingMap((s) => ({ ...s, [claimId]: false }));
    }
  };

  const parseClusterKey = (key = "") => {
    const [network = "-", pattern = "-", minute = "-"] = key.split("|");
    return { network, pattern, minute };
  };

  const isClaimInActiveCluster = (claim) => {
    if (!activeCluster) return true;

    const clusterUserIds = new Set(activeCluster.users || []);
    const claimUserId = claim?.userId?._id || claim?.userId;
    if (!clusterUserIds.has(String(claimUserId))) return false;

    const { minute } = parseClusterKey(activeCluster.key);
    if (!minute || minute === "-") return true;

    const claimMinute = new Date(claim.createdAt).toISOString().slice(0, 16);
    return claimMinute === minute;
  };

  const visibleClaims = useMemo(() => {
    let list = [...claims];

    if (statusFilter !== "ALL") list = list.filter((c) => c.status === statusFilter);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => {
        const email = c?.userId?.email?.toLowerCase() || "";
        const name = c?.userId?.name?.toLowerCase() || "";
        const claimId = c?._id?.toLowerCase() || "";
        return email.includes(q) || name.includes(q) || claimId.includes(q);
      });
    }

    list = list.filter(isClaimInActiveCluster);

    list.sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sortOrder === "LATEST" ? tb - ta : ta - tb;
    });

    return list;
  }, [claims, statusFilter, sortOrder, search, activeCluster]);

  return (
    <AppShell>
      <Card>
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:justify-between mb-3">
          <h3 className="font-semibold">Admin Review Queue</h3>

          <div className="flex flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email / name / claimId"
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-sm"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-sm"
            >
              <option value="ALL">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Review">Review</option>
              <option value="Approved">Approved</option>
              <option value="Fraud">Fraud</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-sm"
            >
              <option value="LATEST">Latest First</option>
              <option value="OLDEST">Oldest First</option>
            </select>

            <Button
              type="button"
              onClick={() => loadData()}
              className="bg-slate-700 hover:bg-slate-600 text-sm"
            >
              Refresh
            </Button>
          </div>
        </div>

        {activeCluster && (
          <div className="mb-3 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex flex-wrap items-center gap-2 justify-between">
            <p className="text-sm text-yellow-200">
              Investigating cluster: <span className="font-semibold">{activeCluster.key}</span>
            </p>
            <Button className="bg-slate-700 hover:bg-slate-600 text-xs" onClick={() => setActiveCluster(null)}>
              Clear Cluster Filter
            </Button>
          </div>
        )}

        {pageLoading ? (
          <div className="text-sm text-slate-300">Loading...</div>
        ) : !visibleClaims.length ? (
          <EmptyState title="No matching claims" subtitle="Try changing filters/search." />
        ) : (
          <div className="space-y-3 max-h-[560px] overflow-auto">
            {visibleClaims.map((c) => {
              const busy = !!loadingMap[c._id];
              const statusCls =
                c.status === "Approved"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : c.status === "Fraud"
                  ? "bg-red-500/20 text-red-300"
                  : c.status === "Review"
                  ? "bg-yellow-500/20 text-yellow-300"
                  : "bg-slate-500/20 text-slate-300";

              return (
                <div key={c._id} className="rounded-xl p-3 bg-white/5 border border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {c.userId?.email || "Unknown"} • {c.disruptionType} • Trust {c.trustScore} • Risk {c.riskScore}
                    </p>
                    <span className={`px-2 py-1 rounded-lg text-xs ${statusCls}`}>{c.status}</span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1">
                    Claim ID: {c._id} • {new Date(c.createdAt).toLocaleString()}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button disabled={busy} onClick={() => decide(c._id, "Approved")} className="bg-emerald-600 hover:bg-emerald-500">
                      {busy ? "Updating..." : "Approve"}
                    </Button>
                    <Button disabled={busy} onClick={() => decide(c._id, "Fraud")} className="bg-red-600 hover:bg-red-500">
                      {busy ? "Updating..." : "Mark Fraud"}
                    </Button>
                    <Button disabled={busy} onClick={() => decide(c._id, "Review")} className="bg-yellow-600 hover:bg-yellow-500">
                      {busy ? "Updating..." : "Keep Review"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Suspicious Clusters</h3>
          <span className="text-xs px-2 py-1 rounded-lg bg-white/10 border border-white/10">Total: {clusters.length}</span>
        </div>

        {!clusters.length ? (
          <EmptyState title="No clusters detected" subtitle="Generate burst claims to detect suspicious groups." />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {clusters.map((cl, idx) => {
              const { network, pattern, minute } = parseClusterKey(cl.key);
              return (
                <div key={cl.key || idx} className="rounded-2xl p-4 bg-white/5 border border-white/10 hover:bg-white/10 transition">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Cluster #{idx + 1}</p>
                    <span className="text-xs px-2 py-1 rounded-lg bg-red-500/20 text-red-300">size: {cl.size}</span>
                  </div>

                  <div className="mt-3 space-y-2 text-sm">
                    <p><span className="text-slate-400">Network:</span> <span className="font-medium">{network}</span></p>
                    <p><span className="text-slate-400">Pattern:</span> <span className="font-medium">{pattern}</span></p>
                    <p><span className="text-slate-400">Time:</span> <span className="font-medium">{minute?.replace("T", " ")}</span></p>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-slate-400 mb-2">Users involved</p>
                    <div className="flex flex-wrap gap-2">
                      {(cl.users || []).map((u) => (
                        <span key={u} className="text-xs px-2 py-1 rounded-md bg-sky-500/20 text-sky-200 border border-sky-400/20" title={u}>
                          {u.slice(-8)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      className="bg-yellow-600 hover:bg-yellow-500 text-xs px-3 py-1.5"
                      onClick={() => {
                        setActiveCluster(cl);
                        toast.success(`Investigating Cluster #${idx + 1}`);
                      }}
                    >
                      Investigate
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </AppShell>
  );
}