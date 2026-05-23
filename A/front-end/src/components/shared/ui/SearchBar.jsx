import { useState, useEffect, useRef } from "react";

const SearchBar = ({ placeholder = "Search...", onSearch, debounceMs = 300 }) => {
  const [value, setValue] = useState("");
  const timerRef = useRef(null);

  const handleChange = (e) => setValue(e.target.value);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSearch && onSearch(value.trim());
    }, debounceMs);
    return () => clearTimeout(timerRef.current);
  }, [value, onSearch, debounceMs]);

  return (
    <div className="search-box">
      <i className="fa-solid fa-magnifying-glass" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        aria-label="search"
      />
    </div>
  );
};

export default SearchBar;