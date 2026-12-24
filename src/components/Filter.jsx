/** A labelled dropdown. */
export default function Filter({ label, value, onChange, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-zinc-300">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 bg-zinc-900 border border-zinc-600 text-white text-sm font-normal px-3 rounded focus:outline-none focus:border-red-500"
      >
        {children}
      </select>
    </label>
  );
}
