export default function PageHeader({ title, children }) {
  return (
    <div className="border-b border-zinc-800 pb-4">
      <h1 className="text-3xl font-black tracking-tight text-white uppercase border-l-4 border-red-600 pl-2">{title}</h1>
      <p className="text-sm text-zinc-400 mt-1">{children}</p>
    </div>
  );
}
