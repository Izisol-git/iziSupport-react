import type { CategoryStat } from '@/interface';
import { Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';
import {useTheme} from "@/context/ThemeContext.tsx";

Chart.register(ArcElement, Tooltip, Legend);

interface CategoryChartProps {
  stats: CategoryStat[];
}

const CategoryChart: React.FC<CategoryChartProps> = ({ stats }) => {
  const {theme} = useTheme();
  const data = {
    labels: stats.map(stat => stat.category_name),
    datasets: [
      {
        data: stats.map(stat => stat.ticket_count),
        backgroundColor: ["#8b5cf6", "#10b981", "#facc15", "#ef4444", "#3b82f6"],
        borderColor: ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"],
        borderWidth: 1,
      },
    ],
  };



  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: theme === 'light' ? '#1f2937' : '#fff', font: { size: 12 } },
      },
    },
  };

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default CategoryChart;