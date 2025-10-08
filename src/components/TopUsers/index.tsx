"use client"

import type React from "react"
import { useEffect, useState, useMemo } from "react"
import axios from "axios"
import { Bar } from "react-chartjs-2"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import { useAuth } from "@/context/AuthContext"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface User {
  id: string
  name: string
  ticket_count: number
}

interface TopUsersProps {
  apiBaseUrl?: string
  className?: string
}

const TopUsers: React.FC<TopUsersProps> = ({ apiBaseUrl = "http://192.168.10.37:8000", className = "" }) => {
  const { token } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDark, setIsDark] = useState(false)

  // Better dark mode detection
  useEffect(() => {
    const checkDarkMode = () => {
      const isDarkMode =
        document.documentElement.classList.contains("dark") ||
        document.body.classList.contains("dark") ||
        window.matchMedia("(prefers-color-scheme: dark)").matches
      setIsDark(isDarkMode)
    }

    checkDarkMode()

    // Listen for theme changes
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    mediaQuery.addEventListener("change", checkDarkMode)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener("change", checkDarkMode)
    }
  }, [])

  // Fetch users data
  useEffect(() => {
    if (!token) return

    const fetchUsers = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await axios.get(`${apiBaseUrl}/api/tickets/top-users`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setUsers(response.data)
      } catch (err) {
        console.error("Error fetching top users:", err)
        setError("Ma'lumotlarni yuklashda xatolik yuz berdi")
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [token, apiBaseUrl])

  // Memoized chart configuration
  const chartConfig = useMemo(() => {
    const colors = {
      primary: isDark ? "#6366F1" : "#4F46E5",
      primaryHover: isDark ? "#7C3AED" : "#3730A3",
      text: isDark ? "#F3F4F6" : "#111827",
      textSecondary: isDark ? "#D1D5DB" : "#6B7280",
      grid: isDark ? "#374151" : "#E5E7EB",
    }

    return {
      data: {
        labels: users.map((user) => user.name),
        datasets: [
          {
            label: "Ticketlar soni",
            data: users.map((user) => user.ticket_count),
            backgroundColor: users.map(() => colors.primary),
            hoverBackgroundColor: users.map(() => colors.primaryHover),
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: "top" as const,
            labels: {
              color: colors.text,
              font: {
                size: 14,
                weight: "500",
              },
              padding: 20,
            },
          },
          title: {
            display: true,
            text: "Top Foydalanuvchilar",
            color: colors.text,
            font: {
              size: 18,
              weight: "bold",
            },
            padding: {
              top: 10,
              bottom: 30,
            },
          },
          tooltip: {
            backgroundColor: isDark ? "#1F2937" : "#FFFFFF",
            titleColor: colors.text,
            bodyColor: colors.text,
            borderColor: colors.grid,
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: (context: any) => `Ticketlar: ${context.parsed.y}`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: colors.textSecondary,
              font: {
                size: 12,
              },
              maxRotation: 45,
            },
            grid: {
              color: colors.grid,
              drawBorder: false,
            },
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: colors.textSecondary,
              font: {
                size: 12,
              },
              precision: 0,
              callback: (value: any) => Math.floor(value),
            },
            grid: {
              color: colors.grid,
              drawBorder: false,
            },
          },
        },
        interaction: {
          intersect: false,
          mode: "index" as const,
        },
        animation: {
          duration: 750,
          easing: "easeInOutQuart",
        },
      },
    }
  }, [users, isDark])

  if (loading) {
    return (
      <div
        className={`p-6 bg-white dark:bg-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}
      >
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-6"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={`p-6 bg-white dark:bg-dark rounded-xl shadow-lg border border-red dark:border-red ${className}`}
      >
        <div className="text-center">
          <div className="text-red dark:text-red mb-2">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <p className="text-red dark:text-red font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-red hover:bg-red text-white rounded-lg transition-colors duration-200"
          >
            Qayta urinish
          </button>
        </div>
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div
        className={`p-6 bg-white dark:bg-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}
      >
        <div className="text-center">
          <div className="text-gray-400 dark:text-gray-500 mb-2">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-gray-500 dark:text-gray-400">Ma'lumot topilmadi</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`p-6 bg-white dark:bg-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 transition-all duration-200 hover:shadow-xl ${className}`}
    >
      <div className="h-80 w-full">
        <Bar data={chartConfig.data}
        //@ts-ignore
        options={chartConfig.options} />
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
          <span>
            Jami foydalanuvchilar: <strong className="text-gray-900 dark:text-gray-100">{users.length}</strong>
          </span>
          <span>
            Jami ticketlar:{" "}
            <strong className="text-gray-900 dark:text-gray-100">
              {users.reduce((sum, user) => sum + user.ticket_count, 0)}
            </strong>
          </span>
          {users.length > 0 && (
            <span>
              Eng faol: <strong className="text-gray-900 dark:text-gray-100">{users[0]?.name}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default TopUsers
