export default function Toast({ toast }) {
  if (!toast) return null;
  const color =
    toast.type === "error" ? "bg-red-500/20 border-red-400/30" :
    toast.type === "success" ? "bg-emerald-500/20 border-emerald-400/30" :
    "bg-sky-500/20 border-sky-400/30";
  return <div className={`fixed right-4 top-4 z-50 px-4 py-2 rounded-xl border ${color}`}>{toast.message}</div>;
}