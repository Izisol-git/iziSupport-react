import { useAuth } from "@/context/AuthContext"
import axios from "axios"
import type { ChartData, ChartOptions } from "chart.js"
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js"
import type React from "react"
import { useEffect, useState, useMemo } from "react"
import { Doughnut } from "react-chartjs-2"

ChartJS.register(ArcElement, Tooltip, Legend)

interface TicketStatistics {
  pending: number
  done: number
  cancelled: number
}

interface ChartProps {
  className?: string
  apiBaseUrl?: string
}

const Chart: React.FC<ChartProps> = ({ className = "", }) => {
  const { token } = useAuth()
  const [stats, setStats] = useState<TicketStatistics | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.body.classList.contains("dark") || window.matchMedia("(prefers-color-scheme: dark)").matches
    }
    return false
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      setIsDark(document.body.classList.contains("dark") || mediaQuery.matches)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  useEffect(() => {
    if (!token) {
      setError("Authentication required")
      setIsLoading(false)
      return
    }

    const fetchStatistics = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const res = await axios.get<TicketStatistics>(`${import.meta.env.VITE_API_URL}/tickets/statistics`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          timeout: 10000,
        })
        setStats(res.data)
      } catch (err) {
        console.error("Error fetching statistics:", err)
        setError("Unable to load ticket statistics. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }
    fetchStatistics()
  }, [token])

  const chartData: ChartData<"doughnut"> = useMemo(() => {
    if (!stats) return { labels: [], datasets: [] }

    return {
      labels: ["Pending", "Completed", "Cancelled"],
      datasets: [
        {
          data: [stats.pending, stats.done, stats.cancelled],
          backgroundColor: [
            isDark ? "#F59E0B" : "#EAB308",
            isDark ? "#10B981" : "#22C55E",
            isDark ? "#EF4444" : "#DC2626",
          ],
          borderColor: isDark ? "#1F2937" : "#FFFFFF",
          borderWidth: 3,
          hoverBackgroundColor: [
            isDark ? "#FBBF24" : "#FDE047",
            isDark ? "#34D399" : "#4ADE80",
            isDark ? "#F87171" : "#FCA5A5",
          ],
          hoverBorderWidth: 4,
        },
      ],
    }
  }, [stats, isDark])
  //@ts-ignore
  const chartOptions: ChartOptions<"doughnut"> = useMemo(
    () => ({
      cutout: "75%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: isDark ? "#F3F4F6" : "#111827",
            font: {
              size: 14,
              weight: "600",
              family: "system-ui, -apple-system, sans-serif",
            },
            padding: 24,
            usePointStyle: true,
            pointStyle: "circle",
          },
        },
        tooltip: {
          backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
          titleColor: isDark ? "#F9FAFB" : "#111827",
          bodyColor: isDark ? "#E5E7EB" : "#374151",
          borderColor: isDark ? "#374151" : "#E5E7EB",
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          displayColors: true,
          callbacks: {
            label: (context: any) => {
              const dataArr = context.dataset.data as number[];
              const total = dataArr.reduce((a, b) => a + b, 0);
              const value = context.parsed;
              let percentage = total > 0 ? (value / total) * 100 : 0;
              percentage = Math.round(percentage * 10) / 10;
              return `${context.label}: ${value} (${percentage === 100 ? 100 : percentage}%)`;
            },
          },

        },
      },
      maintainAspectRatio: false,
      responsive: true,
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 1000,
      },
    }),
    [isDark],
  )
  if (isLoading) {
    return (
      <div
        className={`p-6 rounded-2xl shadow-lg border transition-all duration-200 ${isDark ? "bg-dark border-gray-700" : "bg-white border-gray-200"
          } ${className}`}
      >
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="w-full lg:w-1/2 h-80 flex items-center justify-center">
            <div
              className={`w-48 h-48 rounded-full border-4 border-t-transparent animate-spin ${isDark ? "border-gray-600" : "border-gray-300"
                }`}
            ></div>
          </div>
          <div className="w-full lg:w-1/2 space-y-4">
            <div className={`h-6 rounded animate-pulse ${isDark ? "bg-gray-700" : "bg-gray-200"}`}></div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full animate-pulse ${isDark ? "bg-gray-700" : "bg-gray-200"}`}></div>
                <div className={`h-4 flex-1 rounded animate-pulse ${isDark ? "bg-gray-700" : "bg-gray-200"}`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={`p-8 rounded-2xl shadow-lg border text-center transition-all duration-200 ${isDark ? "bg-dark border-red text-light" : "bg-white border-red text-light"
          } ${className}`}
      >
        <div className="mb-4">
          <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-lg font-medium mb-2">Unable to Load Data</p>
          <p className="text-sm opacity-75">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${isDark ? "bg-red hover:bg-red text-white" : "bg-red hover:bg-red text-light"
            }`}
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!stats) return null

  const total = stats.pending + stats.done + stats.cancelled
  const statsData = [
    {
      label: "Pending",
      value: stats.pending,
      percentage: total > 0 ? ((stats.pending / total) * 100).toFixed(1) : "0",
      color: "bg-yellow-400",
      textColor: isDark ? "text-yellow-400" : "text-yellow-600",
    },
    {
      label: "Completed",
      value: stats.done,
      percentage: total > 0 ? ((stats.done / total) * 100).toFixed(1) : "0",
      color: "bg-green-500",
      textColor: isDark ? "text-green-400" : "text-green-600",
    },
    {
      label: "Cancelled",
      value: stats.cancelled,
      percentage: total > 0 ? ((stats.cancelled / total) * 100).toFixed(1) : "0",
      color: "bg-red",
      textColor: isDark ? "text-light" : "text-light",
    },
  ]

  return (
    <div
      className={`p-6 rounded-2xl shadow-lg border transition-all duration-200 hover:shadow-xl ${isDark ? "bg-dark border-gray-700" : "bg-white border-gray-200"
        } ${className}`}
    >
      <div className="flex flex-col lg:flex-row items-center gap-8">
        <div className="w-full lg:w-1/2 h-80 relative">
          <Doughnut data={chartData} options={chartOptions} />
        </div>

        <div className="w-full lg:w-1/2">
          <h3 className={`text-xl font-bold mb-6 ${isDark ? "text-gray-100" : "text-gray-800"}`}>Ticket Statistics</h3>
          <div className="space-y-4">
            {statsData.map((stat, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border transition-all duration-200 ${isDark
                    ? "bg-gray-700/50 border-gray-600 hover:bg-gray-700"
                    : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full ${stat.color}`}></div>
                    <span className={`font-medium ${isDark ? "text-gray-200" : "text-gray-700"}`}>{stat.label}</span>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${stat.textColor}`}>{stat.value}</div>
                    <div className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>{stat.percentage}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Chart
  