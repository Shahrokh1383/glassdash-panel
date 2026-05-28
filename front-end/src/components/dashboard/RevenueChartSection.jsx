import React, { useRef, useEffect, useState } from "react";
import ChartCard from "../shared/cards/ChartCard";
import PeriodTabs from "../shared/ui/PeriodTabs";
import { useChartTheme } from "../../hooks/dashboard/useChartTheme";
import Chart from "chart.js/auto";
import { useDashboard } from "../../context/dashboard/DashboardContext";

const RevenueChartSection = () => {
  const { data, period } = useDashboard();
  const chartRef = useRef(null);
  const canvasRef = useRef(null);
  const [hasEverHadData, setHasEverHadData] = useState(false);

  const revenueData = data?.revenue_chart;

  // Once we ever have data, keep the canvas forever
  useEffect(() => {
    if (revenueData && revenueData.length > 0) {
      setHasEverHadData(true);
    }
  }, [revenueData]);

  // Apply theme changes (does NOT destroy/recreate)
  useChartTheme(chartRef);

  // CREATE CHART ONLY ONCE – when canvas and first valid data are ready
  useEffect(() => {
    if (!canvasRef.current || !revenueData || revenueData.length === 0) return;
    if (chartRef.current) return; // already created, do nothing

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textColor = isDark ? "rgba(245, 245, 244, 0.7)" : "rgba(26, 26, 26, 0.7)";
    const gridColor = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: revenueData.map((item) => item.date),
        datasets: [
          {
            label: "Revenue",
            data: revenueData.map((item) => item.revenue),
            backgroundColor: revenueData.map((_, i) => {
              const colors = [
                "rgba(52, 211, 153, 0.8)",
                "rgba(212, 165, 116, 0.8)",
                "rgba(224, 122, 95, 0.8)",
              ];
              return colors[i % colors.length];
            }),
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(10, 15, 13, 0.9)",
            titleColor: "#f5f5f4",
            bodyColor: "#f5f5f4",
            borderColor: "rgba(255, 255, 255, 0.1)",
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: (ctx) => "$" + ctx.parsed.y.toLocaleString(),
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: textColor,
              font: { size: 11 },
              callback: (v) => "$" + v / 1000 + "K",
            },
            grid: { color: gridColor, drawBorder: false },
          },
          x: {
            ticks: { color: textColor, font: { size: 11 } },
            grid: { display: false, drawBorder: false },
          },
        },
        animation: { duration: 1500, easing: "easeOutQuart" },
      },
    });
    // No cleanup here! Chart will persist across data updates.
  }, [revenueData]); // runs only when revenueData first becomes available

  // DESTROY CHART ONLY ON REAL UNMOUNT
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, []);

  // UPDATE EXISTING CHART WITH SMOOTH ANIMATION on data change
  useEffect(() => {
    if (!chartRef.current || !revenueData || revenueData.length === 0) return;

    const chart = chartRef.current;
    chart.data.labels = revenueData.map((item) => item.date);
    chart.data.datasets[0].data = revenueData.map((item) => item.revenue);
    chart.data.datasets[0].backgroundColor = revenueData.map((_, i) => {
      const colors = [
        "rgba(52, 211, 153, 0.8)",
        "rgba(212, 165, 116, 0.8)",
        "rgba(224, 122, 95, 0.8)",
      ];
      return colors[i % colors.length];
    });

    // This triggers the animated transition (bars expand/collapse/reorder)
    chart.update("active");
  }, [revenueData]);

  // Show nothing until the very first data arrives
  if (!hasEverHadData) return null;

  return (
    <div className="col-12 col-lg-8">
      <ChartCard
        title="Revenue Analytics"
        subtitle={`${period.charAt(0).toUpperCase() + period.slice(1)} revenue overview`}
        tabs={<PeriodTabs />}
      >
        <canvas ref={canvasRef} id="revenueChart" />
      </ChartCard>
    </div>
  );
};

export default RevenueChartSection;