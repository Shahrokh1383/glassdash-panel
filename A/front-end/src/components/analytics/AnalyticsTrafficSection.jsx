import React, { useRef, useEffect } from "react";
import ChartCard from "../shared/cards/ChartCard";
import AnalyticsPeriodTabs from "./AnalyticsPeriodTabs";
import { useChartTheme } from "../../hooks/dashboard/useChartTheme";
import Chart from "chart.js/auto";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";

const AnalyticsTrafficSection = () => {
  const { data, range, isRefetching } = useAnalytics();
  const chartRef = useRef(null);
  const canvasRef = useRef(null);

  const trafficData = data?.traffic;

  // به‌محض اینکه داده‌ای وجود داشته باشد، کل بخش را نمایش بده (بدون تأخیر)
  if (!trafficData || trafficData.length === 0) return null;

  // Theme changes without destroying chart
  useChartTheme(chartRef);

  // CREATE CHART ONLY ONCE – canvas & data are ready from first render
  useEffect(() => {
    if (!canvasRef.current || chartRef.current) return;

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textColor = isDark ? "rgba(245, 245, 244, 0.7)" : "rgba(26, 26, 26, 0.7)";
    const gridColor = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: trafficData.map((d) => d.date),
        datasets: [
          {
            label: "Page Views",
            data: trafficData.map((d) => d.page_views),
            backgroundColor: "rgba(52, 211, 153, 0.7)",
            borderRadius: 6,
            borderSkipped: false,
            yAxisID: "y",
          },
          {
            label: "Visitors",
            data: trafficData.map((d) => d.visitors),
            type: "line",
            borderColor: "rgba(212, 165, 116, 1)",
            backgroundColor: "rgba(212, 165, 116, 0.1)",
            borderWidth: 2,
            pointRadius: 2,
            pointHoverRadius: 5,
            tension: 0.3,
            yAxisID: "y1",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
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
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            position: "left",
            ticks: {
              color: textColor,
              font: { size: 11 },
              callback: (v) => v / 1000 + "K",
            },
            grid: { color: gridColor, drawBorder: false },
          },
          y1: {
            beginAtZero: true,
            position: "right",
            grid: { display: false },
            ticks: {
              color: textColor,
              font: { size: 11 },
              callback: (v) => v / 1000 + "K",
            },
          },
          x: {
            ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 10 },
            grid: { display: false },
          },
        },
        animation: { duration: 500, easing: "easeOutQuart" },
      },
    });
  }, [trafficData]);

  // DESTROY ONLY ON UNMOUNT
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
    if (!chartRef.current || !trafficData || trafficData.length === 0) return;

    const chart = chartRef.current;
    chart.data.labels = trafficData.map((d) => d.date);
    chart.data.datasets[0].data = trafficData.map((d) => d.page_views);
    chart.data.datasets[1].data = trafficData.map((d) => d.visitors);

    chart.update("active");
  }, [trafficData]);

  const periodLabel =
    range === "7d" ? "7-day" : range === "90d" ? "90-day" : "30-day";

  return (
    <div className="col-12 col-lg-8">
      <ChartCard
        title="Traffic Overview"
        subtitle={`Daily visitors & page views (${periodLabel})`}
        tabs={<AnalyticsPeriodTabs />}
      >
        <div style={{ position: "relative" }}>
          <canvas ref={canvasRef} />
          {isRefetching && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(10, 15, 13, 0.6)",
                borderRadius: "12px",
                zIndex: 10,
              }}
            >
              <div className="spinner-border text-light" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          )}
        </div>
      </ChartCard>
    </div>
  );
};

export default AnalyticsTrafficSection;