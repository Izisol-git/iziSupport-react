import {useEffect, useRef} from 'react';
import {Chart as ChartJS} from 'chart.js';
import type {WeeklyTicketStats} from '@/interface';
import {useTheme} from "@/context/ThemeContext.tsx";

interface WeeklyStatsChartProps {
    stats: WeeklyTicketStats;
}

const WeeklyStatsChart: React.FC<WeeklyStatsChartProps> = ({stats}) => {
    const chartRef = useRef<ChartJS | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const {theme} = useTheme();


    useEffect(() => {
        if (chartRef.current) {
            chartRef.current.destroy(); // Oldingi chart instansiyasini o'chirish
        }


        if (canvasRef.current) {
            chartRef.current = new ChartJS(canvasRef.current, {
                type: 'bar',
                data: {
                    labels: ['Jami', 'Bajarildi', 'Bekor qilindi'],
                    datasets: [
                        {
                            label: 'Haftalik Ticketlar',
                            data: [stats.total, stats.done, stats.canceled],
                            backgroundColor: ['#8b5cf6', '#10b981', '#ef4444'],
                            borderColor: ['#ffffff', '#ffffff', '#ffffff'],
                            borderWidth: 1,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {beginAtZero: true, ticks: {color: theme === 'light' ? '#1f2937' : '#fff'}},
                        x: {ticks: {color: theme === 'light' ? '#1f2937' : '#fff'}},
                    },
                    plugins: {
                        legend: {display: false},
                        title: {display: false},
                    },
                },
            });
        }

        return () => {
            if (chartRef.current) {
                chartRef.current.destroy(); // Komponent yopilganda tozalash
            }
        };
    }, [stats , theme]);

    return (
        <div className="h-64">
            <canvas ref={canvasRef} id="weekly-stats-chart"/>
        </div>
    );
};

export default WeeklyStatsChart;