import { Search } from "lucide-react";
import VoiceSearch from "./VoiceSearch";

export default function SearchBar({
  search,
  setSearch,
}) {
  return (
    <div className="flex w-full items-center gap-2 rounded-full border border-slate-700/60 bg-slate-900/70 px-4 py-2 shadow-lg shadow-black/20 backdrop-blur-xl">
      <Search size={18} className="text-[#d4af37]" />
      <input
        type="text"
        placeholder="Search products..."
        className="w-full border-0 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-400"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search products"
      />
      <VoiceSearch onTranscript={(text) => setSearch(text)} />
    </div>
  );
}