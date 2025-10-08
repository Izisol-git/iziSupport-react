
import { useEffect, useRef } from 'react';
import { Chart as ChartJS } from 'chart.js';
import type { PriorityStat } from "@/interface"

interface FilteredPriorityChartProps {
  stats: PriorityStat[];
}

const FilteredPriorityChart: React.FC<FilteredPriorityChartProps> = ({ stats }) => {
  const chartRef = useRef<ChartJS | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    if (canvasRef.current) {
      chartRef.current = new ChartJS(canvasRef.current, {
        type: 'pie',
        data: {
          labels: stats.map((stat) => stat.priority.charAt(0).toUpperCase() + stat.priority.slice(1)),
          datasets: [
            {
              data: stats.map((stat) => stat.ticket_count),
              backgroundColor: ['#10b981', '#facc15', '#ef4444'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff'],
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#1f2937', font: { size: 12 } },
            },
          },
        },
      });
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [stats]);

  return (
    <div className="h-64">
      <canvas ref={canvasRef} id="filtered-priority-chart" />
    </div>
  );
};

export default FilteredPriorityChart;