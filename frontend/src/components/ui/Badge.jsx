export default function Badge({ score }) {
  let cls = "bg-red-500/20 text-red-300 border-red-400/30";
  if (score >= 80) cls = "bg-emerald-500/20 text-emerald-300 border-emerald-400/30";
  else if (score >= 50) cls = "bg-yellow-500/20 text-yellow-300 border-yellow-400/30";
  return <span className={`px-2 py-1 text-xs rounded-lg border ${cls}`}>Trust {score}</span>;
}