import {useEffect, useRef, useState} from 'react';
import { Chart as ChartJS } from 'chart.js';
import type { TicketStats } from '@/interface';
import {useTheme} from "@/context/ThemeContext.tsx";

interface StatusChartProps {
  stats: TicketStats;
}

const StatusChart: React.FC<StatusChartProps> = ({ stats }) => {
  const chartRef = useRef<ChartJS | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<'light' | 'dark'>('light');
  const {theme} = useTheme();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      setIsDarkMode(savedTheme);
    }
  }, [isDarkMode]); // <-- bu yerga dependency qo‘ymaslik kerak!

  useEffect(() => {
    // const isDarkMode = document.documentElement.classList.contains("dark");

     // dark mode → text-gray-200 , light → text-gray-800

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
              labels: {
                color: theme === 'light' ? '#1f2937' : '#fff',
                font: { size: 12 }
              },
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
        <canvas ref={canvasRef} id="status-chart" />
      </div>
  );
};

export default StatusChart;
