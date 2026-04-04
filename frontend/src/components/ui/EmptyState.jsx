export default function EmptyState({ title = "No data", subtitle = "Nothing to show yet." }) {
  return (
    <div className="glass rounded-2xl p-8 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="text-slate-400 mt-1">{subtitle}</p>
    </div>
  );
}