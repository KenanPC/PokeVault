import React from 'react';
import { FilterState } from '../types';

interface FiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  availableSets: string[];
}

const Filters: React.FC<FiltersProps> = ({ filters, onFilterChange, availableSets }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    onFilterChange({
      ...filters,
      [name]: val,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Mobile Toggle Header */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex sm:hidden items-center justify-between bg-white hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Filters & Search</span>
        </div>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div className={`${isExpanded ? 'block' : 'hidden'} sm:block p-3 sm:p-6 space-y-2 sm:space-y-4 border-t border-slate-100 sm:border-t-0`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
        <div>
          <label className="block text-[10px] sm:text-xs font-bold text-slate-400 uppercase mb-1 sm:mb-1.5 tracking-wider">
            Search Pokemon
          </label>
          <div className="relative">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Search name or #"
              className="w-full px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-sm sm:text-slate-700 placeholder:text-slate-300"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] sm:text-xs font-bold text-slate-400 uppercase mb-1 sm:mb-1.5 tracking-wider">
            Filter by Set
          </label>
          <div className="relative">
            <select
              name="setName"
              value={filters.setName}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-sm sm:text-slate-700 appearance-none cursor-pointer"
            >
              <option value="">All Sets</option>
              {availableSets.map(set => (
                <option key={set} value={set}>{set}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 sm:pr-4 pointer-events-none text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group bg-slate-50 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 w-full hover:bg-white transition-colors">
            <input
              type="checkbox"
              name="onlyFirstEdition"
              checked={filters.onlyFirstEdition}
              onChange={handleChange}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded border-slate-300 text-red-500 focus:ring-red-500 cursor-pointer"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
              1st Edition
            </span>
          </label>
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group bg-slate-50 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl border border-slate-200 w-full hover:bg-white transition-colors">
            <input
              type="checkbox"
              name="onlyHolo"
              checked={filters.onlyHolo}
              onChange={handleChange}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded border-slate-300 text-red-500 focus:ring-red-500 cursor-pointer"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
              Holographic
            </span>
          </label>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Filters;