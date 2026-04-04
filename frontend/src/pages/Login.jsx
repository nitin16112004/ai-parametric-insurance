import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function Login() {
  const { login, loading } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    const res = await login(form.email, form.password);

    if (!res.ok) {
      alert(res.message);
      return;
    }

    // role-based redirect
    const role = res?.user?.role || sessionStorage.getItem("role");
    if (role === "admin") nav("/admin");
    else nav("/dashboard");
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <Card className="w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Sign in</h2>
        <form onSubmit={submit} className="space-y-3">
          <input
            className="w-full p-3 rounded-xl bg-white/10"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            className="w-full p-3 rounded-xl bg-white/10"
            placeholder="Password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <Button disabled={loading} className="w-full">
            {loading ? "Loading..." : "Login"}
          </Button>
        </form>
        <p className="mt-3 text-sm text-slate-300">
          No account?{" "}
          <Link to="/register" className="text-sky-300">
            Register
          </Link>
        </p>
      </Card>
    </div>
  );
}