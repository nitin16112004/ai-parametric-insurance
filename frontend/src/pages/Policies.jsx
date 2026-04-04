import { useEffect, useState } from "react";
import AppShell from "../components/layout/AppShell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import api from "../services/api";
import useGeoLocation from "../hooks/useGeoLocation";
import toast from "react-hot-toast";

export default function Policies() {
  const [policies, setPolicies] = useState([]);
  const [form, setForm] = useState({
    premium: 149,
    triggerType: "rain",
    city: "Current Location",
    lat: "",
    lon: "",
  });

  const { getCurrentLocation, locLoading } = useGeoLocation();

  const load = () =>
    api.get("/api/policies").then((r) => setPolicies(r.data?.data?.policies || []));

  useEffect(() => { load(); }, []);

  const useMyLocation = async () => {
    try {
      const loc = await getCurrentLocation();
      setForm((s) => ({ ...s, lat: loc.lat, lon: loc.lon }));
      toast.success("Location captured");
    } catch {
      toast.error("Unable to fetch location");
    }
  };

  const create = async (e) => {
    e.preventDefault();
    await api.post("/api/policies", {
      premium: Number(form.premium),
      triggerType: form.triggerType,
      location: { city: form.city, lat: Number(form.lat), lon: Number(form.lon) },
    });
    toast.success("Policy created");
    load();
  };

  return (
    <AppShell>
      <Card>
        <h3 className="font-semibold mb-3">Create Policy</h3>
        <form onSubmit={create} className="grid md:grid-cols-2 gap-3">
          <input className="p-2 rounded-lg bg-white/10" placeholder="Premium" value={form.premium}
            onChange={(e)=>setForm({...form,premium:e.target.value})}/>
          <select className="p-2 rounded-lg bg-white/10" value={form.triggerType}
            onChange={(e)=>setForm({...form,triggerType:e.target.value})}>
            <option value="rain">rain</option>
            <option value="traffic">traffic</option>
          </select>

          <input className="p-2 rounded-lg bg-white/10" placeholder="Latitude" value={form.lat}
            onChange={(e)=>setForm({...form,lat:e.target.value})}/>
          <input className="p-2 rounded-lg bg-white/10" placeholder="Longitude" value={form.lon}
            onChange={(e)=>setForm({...form,lon:e.target.value})}/>

          <div className="flex gap-2 md:col-span-2">
            <Button type="button" onClick={useMyLocation} disabled={locLoading}>
              {locLoading ? "Fetching..." : "Use My Current Location"}
            </Button>
            <Button>Create Policy</Button>
          </div>
        </form>
      </Card>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {policies.map((p) => (
          <Card key={p._id}>
            <p>{p.triggerType}</p>
            <p>Premium: {p.premium}</p>
            <p>Status: {p.status}</p>
            <p className="text-xs text-slate-400">{p.location?.lat}, {p.location?.lon}</p>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}