import { useEffect, useCallback, useRef } from "react";

/**
 * Custom hook to update Chart.js chart colors on theme change.
 * @param {React.MutableRefObject<Chart|null>} chartRef
 */
export function useChartTheme(chartRef) {
  const timeoutRef = useRef(null);

  const updateColors = useCallback(
    (theme) => {
      // Clear any pending timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      const chart = chartRef.current;
      if (!chart) return;

      // Safety check: if the canvas has been removed from the DOM or is null,
      // Chart.js will throw "can't access property 'ownerDocument', element is null"
      if (!chart.canvas || !chart.canvas.parentNode) return;

      const isDark = theme === "dark";
      const textColor = isDark
        ? "rgba(245, 245, 244, 0.7)"
        : "rgba(26, 26, 26, 0.7)";
      const gridColor = isDark
        ? "rgba(255, 255, 255, 0.05)"
        : "rgba(0, 0, 0, 0.05)";

      // Use requestAnimationFrame to ensure the chart has finished rendering
      // before updating. This prevents race conditions.
      timeoutRef.current = setTimeout(() => {
        try {
          if (chart.canvas && chart.canvas.parentNode) {
            chart.options.scales.y.ticks.color = textColor;
            chart.options.scales.x.ticks.color = textColor;
            chart.options.scales.y.grid.color = gridColor;
            chart.update();
          }
        } catch (err) {
          console.warn("Chart theme update failed:", err);
        }
      }, 0);
    },
    [chartRef]
  );

  useEffect(() => {
    const handleThemeChange = (event) => {
      updateColors(event.detail.theme);
    };

    document.addEventListener("themeChanged", handleThemeChange);
    // Run on mount with current theme, but with a small delay to ensure
    // the chart has been created first
    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "dark";
    
    // Delay the initial update to give RevenueChartSection time to create the chart
    const initialTimeout = setTimeout(() => {
      updateColors(currentTheme);
    }, 100);

    return () => {
      document.removeEventListener("themeChanged", handleThemeChange);
      clearTimeout(initialTimeout);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [updateColors]);
}