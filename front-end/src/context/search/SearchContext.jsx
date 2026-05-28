import { createContext, useContext, useState, useCallback } from "react";

const SearchContext = createContext({
  searchConfig: { onSearch: null, placeholder: "" },
  setSearchConfig: () => {},
});

export function SearchProvider({ children }) {
  const [config, setConfig] = useState({ onSearch: null, placeholder: "" });

  const setSearchConfig = useCallback((newConfig) => {
    setConfig(newConfig);
  }, []);

  return (
    <SearchContext.Provider value={{ searchConfig: config, setSearchConfig }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  return useContext(SearchContext);
}