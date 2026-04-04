import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function Register() {
  const { register, loading } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", city: "Bengaluru", lat: 12.97, lon: 77.59
  });

  const submit = async (e) => {
    e.preventDefault();
    const res = await register({
      name: form.name, email: form.email, password: form.password,
      location: { city: form.city, lat: Number(form.lat), lon: Number(form.lon) }
    });
    if (res.ok) nav("/login");
    else alert(res.message);
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Create account</h2>
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full p-3 rounded-xl bg-white/10" placeholder="Name" onChange={(e)=>setForm({...form,name:e.target.value})}/>
          <input className="w-full p-3 rounded-xl bg-white/10" placeholder="Email" onChange={(e)=>setForm({...form,email:e.target.value})}/>
          <input type="password" className="w-full p-3 rounded-xl bg-white/10" placeholder="Password" onChange={(e)=>setForm({...form,password:e.target.value})}/>
          <Button disabled={loading} className="w-full">{loading ? "Loading..." : "Register"}</Button>
        </form>
        <p className="mt-3 text-sm text-slate-300">Already have account? <Link to="/login" className="text-sky-300">Login</Link></p>
      </Card>
    </div>
  );
}