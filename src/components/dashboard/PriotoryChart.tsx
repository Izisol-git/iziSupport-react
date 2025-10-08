// import type { PriorityStat } from '@/interface';
// import { Pie } from 'react-chartjs-2';
// import { Chart, ArcElement, Tooltip, Legend } from 'chart.js';

// Chart.register(ArcElement, Tooltip, Legend);

// interface PriorityChartProps {
//     stats: PriorityStat[];
// }

// const PriorityChart: React.FC<PriorityChartProps> = ({ stats }) => (
//     <div className="h-64">
//         {/* Pie chart using react-chartjs-2 */}
//         <Pie
//             data={{
//                 labels: stats.map(stat => stat.priority.charAt(0).toUpperCase() + stat.priority.slice(1)),
//                 datasets: [{
//                     data: stats.map(stat => stat.ticket_count),
//                     backgroundColor: ["#10b981", "#facc15", "#ef4444"],
//                     borderColor: ["#ffffff", "#ffffff", "#ffffff"],
//                     borderWidth: 1
//                 }]
//             }}
//             options={{
//                 responsive: true,
//                 maintainAspectRatio: false,
//                 plugins: {
//                     legend: {
//                         position: "bottom",
//                         labels: { color: "#1f2937", font: { size: 12 } }
//                     }
//                 }
//             }}
//         />
//     </div>



// );


// export default PriorityChart;