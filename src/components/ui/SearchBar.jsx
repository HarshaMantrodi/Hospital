import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        size={13}
        className="absolute left-3 text-slate-400 pointer-events-none"
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-8 pr-3 h-9 rounded-xl border border-slate-200 bg-slate-50
                   text-sm text-slate-700 placeholder-slate-400
                   focus:outline-none focus:border-teal focus:bg-white
                   transition-colors duration-150 w-52"
      />
    </div>
  )
}
