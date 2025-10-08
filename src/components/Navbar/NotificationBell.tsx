import { useAuth } from '@/context/AuthContext'
import axios from 'axios'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import { Bell } from 'lucide-react'
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

interface User {
  id: number
  name?: string
  email?: string
  [key: string]: any
}

export default function NotificationBell() {
  const { token } = useAuth()
  const [user, setUser] = useState<User | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [animate, setAnimate] = useState(false)
  const echoRef = useRef<Echo<any> | null>(null)
  const navigate = useNavigate()

  const api = useMemo(() => {
    return axios.create({
      baseURL: `${import.meta.env.VITE_API_URL}`,
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
        Accept: 'application/json',
      },
    })
  }, [token])

  const fetchUserData = useCallback(async () => {
    if (!token) return null
    try {
      const meRes = await api.get('/me')
      setUser(meRes.data)
      return meRes.data
    } catch (error) {
      console.error('Fetch user data error:', error)
      return null
    }
  }, [token, api])
  const fetchInitialUnreadCount = useCallback(async () => {
    if (!token) return
    try {
      const res = await api.get('/notifications/unread-count')
      setUnreadCount(res.data.count || 0)
    } catch (error) {
      console.error('Initial unread count fetch error:', error)
    }
  }, [token, api])

  const updateUnreadBadge = useCallback((newCount: number) => {
    setUnreadCount(typeof newCount === 'number' ? newCount : prev => prev + 1)
    setAnimate(true)
    setTimeout(() => setAnimate(false), 600)
  }, [])

  useEffect(() => {
    if (!token) return
    let isMounted = true

    fetchUserData().then(fetchedUser => {
      if (!isMounted || !fetchedUser) return

      fetchInitialUnreadCount()

      if (typeof window !== 'undefined') {
        window.Pusher = Pusher
      }

      if (!echoRef.current) {
        echoRef.current = new Echo({
          broadcaster: 'pusher',
          key: '52ed9e8125a77df1e1b6',
          cluster: 'ap3',
          forceTLS: true,
          authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
          auth: {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        })
      }

      const echo = echoRef.current
      const adminChannel = echo.private('admin.notifications')
      const personalChannel = echo.private(`user.${fetchedUser.id}.notifications`)

      // ✅ Real-time count update
      personalChannel.listen('.unread.count.changed', (data: { unread_count: number }) => {
        updateUnreadBadge(data.unread_count)
      })

      // ✅ Qo'shimcha eventlar (agar kerak bo'lsa)
      adminChannel.listen('.ticket.created', (data: any) => updateUnreadBadge(data.unread_count))
      adminChannel.listen('.ticket.updated', (data: any) => updateUnreadBadge(data.unread_count))
      personalChannel.listen('.ticket.status.changed', (data: any) => updateUnreadBadge(data.unread_count))
      personalChannel.listen('.ticket.replied', (data: any) => updateUnreadBadge(data.unread_count))
    })

    return () => {
      isMounted = false
      if (echoRef.current) {
        echoRef.current.leave('admin.notifications')
        if (user?.id) echoRef.current.leave(`user.${user.id}.notifications`)
      }
    }
  }, [token, fetchUserData, fetchInitialUnreadCount, updateUnreadBadge, user?.id])

  const handleNotificationClick = useCallback(() => {
    navigate('/notification')
  }, [navigate])

  return (
    <div
      className="relative group cursor-pointer"
      aria-label="Notifications"
      onClick={handleNotificationClick}
    >
      <Bell
        className="transition-transform group-hover:scale-110 group-hover:text-blue"
        size={28}
      />
      {unreadCount > 0 && (
        <span
          className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white shadow-lg ring-2 ring-white ${
            animate ? 'animate-bounce' : ''
          }`}
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </div>
  )
}
