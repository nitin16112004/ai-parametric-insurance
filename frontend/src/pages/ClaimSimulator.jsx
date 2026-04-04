import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import api from "../services/api";
import useGeoLocation from "../hooks/useGeoLocation";
import toast from "react-hot-toast";

export default function ClaimSimulator() {
  const [policies, setPolicies] = useState([]);
  const [policyId, setPolicyId] = useState("");
  const [simulateFraud, setSimulateFraud] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userLoc, setUserLoc] = useState({ lat: "", lon: "" });

  const { getCurrentLocation, locLoading } = useGeoLocation();

  useEffect(() => {
    api.get("/api/policies").then((r) => {
      const arr = r.data?.data?.policies || [];
      setPolicies(arr);
      if (arr[0]?._id) setPolicyId(arr[0]._id);
    });
  }, []);

  const useMyLocation = async () => {
    try {
      const loc = await getCurrentLocation();
      setUserLoc({ lat: loc.lat, lon: loc.lon });
      toast.success("Live location added");
    } catch {
      toast.error("Location fetch failed");
    }
  };

  const trigger = async () => {
    try {
      setLoading(true);
      const disruptionType = simulateFraud ? "traffic" : "rain";

      const payload = {
        policyId,
        disruptionType,
        userLocation: userLoc.lat && userLoc.lon
          ? { lat: Number(userLoc.lat), lon: Number(userLoc.lon) }
          : undefined,
      };

      const { data } = await api.post("/api/claims/trigger", payload);
      setResult(data?.data?.claim || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <Card className="space-y-4">
        <h2 className="text-xl font-bold">Claim Simulator</h2>

        <select className="w-full p-3 rounded-xl bg-white/10" value={policyId} onChange={(e)=>setPolicyId(e.target.value)}>
          {policies.map((p) => <option key={p._id} value={p._id}>{p.triggerType} - {p._id.slice(-6)}</option>)}
        </select>

        <div className="grid md:grid-cols-2 gap-2">
          <input className="p-2 rounded-lg bg-white/10" placeholder="lat" value={userLoc.lat}
            onChange={(e)=>setUserLoc({...userLoc,lat:e.target.value})}/>
          <input className="p-2 rounded-lg bg-white/10" placeholder="lon" value={userLoc.lon}
            onChange={(e)=>setUserLoc({...userLoc,lon:e.target.value})}/>
        </div>

        <div className="flex gap-2">
          <Button type="button" onClick={useMyLocation} disabled={locLoading}>
            {locLoading ? "Fetching..." : "Use My Current Location"}
          </Button>
        </div>

        <label className="flex gap-2 items-center">
          <input type="checkbox" checked={simulateFraud} onChange={(e)=>setSimulateFraud(e.target.checked)} />
          Simulate Fraud
        </label>

        <Button onClick={trigger} disabled={loading}>
          {loading ? "Evaluating..." : "Trigger Claim"}
        </Button>
      </Card>

      {result && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="mt-4">
            <p>Status: <b>{result.status}</b></p>
            <p>Trust: <b>{result.trustScore}</b> | Risk: <b>{result.riskScore}</b></p>
          </Card>
        </motion.div>
      )}
    </AppShell>
  );
}