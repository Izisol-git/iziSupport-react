import { useEffect, useRef } from 'react';
import { Chart as ChartJS } from 'chart.js';
import type { TicketStats } from '@/interface';

interface StatusChartProps {
  stats: TicketStats;
}

const StatusChart: React.FC<StatusChartProps> = ({ stats }) => {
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
          labels: ['Kutilmoqda', 'Bajarildi', 'Bekor qilindi'],
          datasets: [
            {
              data: [stats.pending, stats.done, stats.cancelled],
              backgroundColor: ['#facc15', '#10b981', '#ef4444'],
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
      <canvas ref={canvasRef} id="status-chart" />
    </div>
  );
};

export default StatusChart;