import React, { useRef, useEffect } from "react";
import ChartCard from "../shared/cards/ChartCard";
import { useAnalytics } from "../../context/analytics/AnalyticsContext";
import Chart from "chart.js/auto";

const dotColors = ["emerald", "gold", "coral"];

const AnalyticsDevicesChart = () => {
  const { data } = useAnalytics();
  const chartRef = useRef(null);
  const canvasRef = useRef(null);

  const devices = data?.devices;
  if (!devices || devices.length === 0) return null;

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) {
      const chart = chartRef.current;
      chart.data.labels = devices.map((d) => d.device);
      chart.data.datasets[0].data = devices.map((d) => d.percentage);
      chart.update();
      return;
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: "doughnut",
      data: {
        labels: devices.map((d) => d.device),
        datasets: [
          {
            data: devices.map((d) => d.percentage),
            backgroundColor: ["#34d399", "#d4a574", "#e07a5f"], // emerald, gold, coral
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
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
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.parsed}%`,
            },
          },
        },
        animation: {
          animateRotate: true,
          duration: 1500,
          easing: "easeOutQuart",
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [devices]);

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <ChartCard title="Devices" subtitle="Traffic by device type">
        <div className="devices-content">
          <div className="device-chart-wrapper" style={{ position: "relative" }}>
            <canvas ref={canvasRef} />
            <div className="device-center">
              <span className="device-value">100%</span>
              <span className="device-label">Total</span>
            </div>
          </div>
          <div className="device-legend">
            {devices.map((d, idx) => (
              <div key={d.device} className="legend-item">
                <span
                  className={`legend-dot ${
                    dotColors[idx % dotColors.length]
                  }`}
                ></span>
                <span>
                  {d.device} ({d.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </ChartCard>
    </div>
  );
};

export default AnalyticsDevicesChart;