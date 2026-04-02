export default function Spinner({ text = 'Chargement…' }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-3">
      <div className="w-10 h-10 rounded-full border-4 border-ink-100 border-t-ink-600 animate-spin" />
      <p className="text-sm text-ink-400">{text}</p>
    </div>
  )
}
