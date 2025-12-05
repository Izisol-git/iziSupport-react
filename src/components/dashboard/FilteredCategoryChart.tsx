
import { useEffect, useRef } from 'react';
import { Chart as ChartJS } from 'chart.js';
import type { CategoryStat } from '@/interface';
import {useTheme} from "@/context/ThemeContext.tsx";

interface FilteredCategoryChartProps {
  stats: CategoryStat[];
}

const FilteredCategoryChart: React.FC<FilteredCategoryChartProps> = ({ stats }) => {
  const chartRef = useRef<ChartJS | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {theme} = useTheme();
  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    if (canvasRef.current) {
      chartRef.current = new ChartJS(canvasRef.current, {
        type: 'doughnut',
        data: {
          labels: stats.map((stat) => stat.category_name),
          datasets: [
            {
              data: stats.map((stat) => stat.ticket_count),
              backgroundColor: ['#8b5cf6', '#10b981', '#facc15', '#ef4444', '#3b82f6', '#f97316', '#22d3ee', '#ec4899'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'],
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
              labels: { color: theme === 'light' ? '#1f2937' : '#fff', font: { size: 12 } },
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
  }, [stats , theme]);

  return (
    <div className="h-64">
      <canvas ref={canvasRef} id="filtered-category-chart" />
    </div>
  );
};

export default FilteredCategoryChart;