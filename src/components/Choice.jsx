/** Buttons of which one is active. options: { value: label } */
export default function Choice({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(options).map(([key, label]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          aria-pressed={value === key}
          className={`min-h-11 px-5 rounded-md text-sm font-bold cursor-pointer transition-colors ${
            value === key ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
