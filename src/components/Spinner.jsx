export default function Spinner({ className = 'min-h-[60vh]' }) {
  return (
    <div role="status" aria-label="Loading" className={`flex items-center justify-center ${className}`}>
      <div className="animate-spin rounded-full h-10 w-10 border-y-2 border-red-600" />
    </div>
  );
}
