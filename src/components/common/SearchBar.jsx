import { Search, X } from "lucide-react";
import "./SearchBar.css";
export default function SearchBar({
  value,
  onChange,
  placeholder = "Search",
  className = "",
}) {
  return (
    <label className={`search-bar ${className}`}>
      <Search size={16} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          <X size={14} />
        </button>
      )}
    </label>
  );
}
