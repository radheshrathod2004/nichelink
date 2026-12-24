const sizes = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export default function Avatar({ src, name = 'User', size = 'md', online = false, className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size] || sizes.md} rounded-full object-cover ring-1 ring-slate-200 bg-slate-100`}
        />
      ) : (
        <div
          className={`${sizes[size] || sizes.md} rounded-full bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center ring-1 ring-indigo-200/70`}
        >
          {initials || 'U'}
        </div>
      )}
      {online && (
        <span
          className="absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
          title="Online"
        />
      )}
    </div>
  );
}
