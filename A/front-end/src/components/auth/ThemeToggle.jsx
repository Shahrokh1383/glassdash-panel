import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggle = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <button className="auth-theme-toggle" onClick={toggle} aria-label="Toggle theme">
      <i className={`fa-solid ${theme === "dark" ? "fa-sun" : "fa-moon"}`}></i>
    </button>
  );
}