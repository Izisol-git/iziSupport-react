
import type React from "react"
import { useEffect, useState, useMemo } from "react"
import axios from "axios"
import { Bar } from "react-chartjs-2"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import { useAuth } from "@/context/AuthContext"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface DepartmentData {
  department_name: string
  ticket_count: number
  is_active: boolean
}

interface DepartmentStatisticsProps {
  apiBaseUrl?: string
  className?: string
}

const DepartmentStatistics: React.FC<DepartmentStatisticsProps> = ({
 
  className = "",
}) => {
  const { token } = useAuth()
  const [data, setData] = useState<DepartmentData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return (
        document.documentElement.classList.contains("dark") || window.matchMedia("(prefers-color-scheme: dark)").matches
      )
    }
    return false
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      setIsDark(document.documentElement.classList.contains("dark") || mediaQuery.matches)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/tickets/department-statistics`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setData(response.data)
    } catch (err) {
      console.error("Failed to fetch department statistics:", err)
      setError("Failed to load department statistics")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchData()
    }
  }, [token])

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.department_name),
      datasets: [
        {
          label: "Ticketlar soni",
          data: data.map((d) => d.ticket_count),
          backgroundColor: data.map((d) => {
            if (!d.is_active) {
              return isDark ? "#374151" : "#F3F4F6"
            }
            return isDark ? "#6366F1" : "#4F46E5"
          }),
          borderColor: data.map((d) => {
            if (!d.is_active) {
              return isDark ? "#4B5563" : "#E5E7EB"
            }
            return isDark ? "#818CF8" : "#6366F1"
          }),
          borderWidth: 1,
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    }),
    [data, isDark],
  )

  const options = useMemo(
  () => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
        labels: {
          color: isDark ? "var(--color-gray2)" : "var(--color-dark1)", 
          font: { size: 12, weight: "500" },
          padding: 20,
        },
      },
      title: {
        display: true,
        text: "Bo'limlar statistikasi",
        color: isDark ? "var(--color-light)" : "var(--color-black)", 
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: isDark ? "var(--color-dark2)" : "var(--color-light)", 
        titleColor: isDark ? "var(--color-light)" : "var(--color-black)", 
        bodyColor: isDark ? "var(--color-gray2)" : "var(--color-dark1)", 
        borderColor: isDark ? "var(--color-gray4)" : "var(--color-gray3)", 
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const isActive = data[context.dataIndex]?.is_active
            return `${context.dataset.label}: ${context.parsed.y} ${
              isActive ? "(Faol)" : "(Nofaol)"
            }`
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: isDark ? "var(--color-gray3)" : "var(--color-dark1)", 
          font: { size: 11 },
          maxRotation: 45,
        },
        grid: {
          color: isDark ? "var(--color-dark1)" : "var(--color-gray2)", 
          drawBorder: false,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: isDark ? "var(--color-gray3)" : "var(--color-dark1)", 
          font: { size: 11 },
          precision: 0,
        },
        grid: {
          color: isDark ? "var(--color-dark1)" : "var(--color-gray2)", 
          drawBorder: false,
        },
      },
    },
    animation: {
      duration: 1000,
      easing: "easeInOutQuart" as const,
    },
  }),
  [isDark, data],
)


  const LoadingSkeleton = () => (
    <div className="animate-pulse">
      <div className="h-6 bg-bg  rounded mb-4 w-48"></div>
      <div className="space-y-3">
        <div className="h-4 bg-bg  rounded w-full"></div>
        <div className="h-4 bg-bg  rounded w-5/6"></div>
        <div className="h-4 bg-bg  rounded w-4/6"></div>
        <div className="h-4 bg-bg  rounded w-3/6"></div>
      </div>
    </div>
  )

  if (error) {
    return (
      <div
        className={`p-6 bg-bg border border-bg dark:border-gray-700 rounded-xl shadow-sm w-full max-w-4xl ${className}`}
      >
        <div className="text-center">
          <div className="text-red-500 dark:text-red-400 mb-2">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Ma'lumotlarni yuklashda xatolik</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue hover:bg-blue text-white rounded-lg transition-colors duration-200 font-medium"
          >
            Qayta urinish
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`p-6 bg-bg border border-bg dark:border-gray-700 rounded-xl shadow-sm w-full max-w-4xl transition-all duration-200 hover:shadow-md ${className}`}
    >
      {loading ? (
        <LoadingSkeleton />
      ) : data.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 dark:text-gray-500 mb-2">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Ma'lumot topilmadi</h3>
          <p className="text-gray-600 dark:text-gray-400">Hozircha bo'limlar statistikasi mavjud emas</p>
        </div>
      ) : (
        <>
          <div className="h-80 mb-4">
            <Bar
              data={chartData}
              //@ts-ignore
              options={options}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-bg dark:border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold dark:text-light text-dark1 ">{data.length}</div>
              <div className="text-sm dark:text-light text-dark2 ">Jami bo'limlar</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold dark:text-light text-dark1 ">
                {data.filter((d) => d.is_active).length}
              </div>
              <div className="text-sm dark:text-light text-dark2 ">Faol bo'limlar</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {data.reduce((sum, d) => sum + d.ticket_count, 0)}
              </div>
              <div className="text-sm dark:text-light text-dark2 ">Jami ticketlar</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold dark:text-light text-dark1 ">
                {data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.ticket_count, 0) / data.length) : 0}
              </div>
              <div className="text-sm dark:text-light text-dark2 ">O'rtacha ticket</div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default DepartmentStatistics
