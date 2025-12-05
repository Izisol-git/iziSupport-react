import React, { useEffect, useRef, useState } from "react";
import {LogOut, Loader2, Key} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "../themeButton";
import NotificationBell from "./NotificationBell";

interface HeaderProps {
  userName?: string;
  profileImage?: string;
  notificationCount?: number;
  showPasswordModal: boolean;
  setShowPasswordModal: (showPasswordModal: boolean) => void;
}

// interface UserData {
//   id: number;
//   department_id: number;
//   name: string;
//   email: string;
//   role: string;
//   phone: string;
//   telegram: string;
// }

const Navbar: React.FC<HeaderProps> = ({
  userName = "",
  profileImage = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ecZDXbByEdm0x2i2swyvsvEvHVbgwX.png",
  notificationCount = 0,
    setShowPasswordModal
}) => {
  const navigate = useNavigate();
  const { logout, loading } = useAuth();
  const [localTime, setLocalTime] = useState("");
  const userData = useAuth().user
  // const [userData, setUserData] = useState<UserData | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);





  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted =
          now.getFullYear() + "-" +
          String(now.getMonth() + 1).padStart(2, "0") + "-" +
          String(now.getDate()).padStart(2, "0") + " " +
          String(now.getHours()).padStart(2, "0") + ":" +
          String(now.getMinutes()).padStart(2, "0")
      setLocalTime(
          formatted
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 9000);
    return () => clearInterval(interval);
  }, []);

  // useEffect(() => {
  //   const fetchUserData = async () => {
  //     try {
  //       if (!token) return;
  //
  //       const meRes = await axios.get<UserData>(
  //         `${import.meta.env.VITE_API_URL}/me`,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //             Accept: "application/json",
  //           },
  //         }
  //       );
  //       console.log(meRes);
  //
  //       setUserData(meRes.data);
  //     } catch (error) {
  //       console.error("Failed to fetch user data:", error);
  //     }
  //   };
  //
  //   void fetchUserData();
  // }, [token]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdown(false);
      }
    };
    const handleScroll = () => setIsScrolled(window.scrollY > 0);

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header
      className={`flex items-center justify-between pl-20 px-4 sm:px-6 py-3 bg-white dark:bg-bgDarkTwo border-b border-gray-200 dark:border-gray-700
        ${isScrolled ? "bg-white/70   shadow-md" : ""}
        text-gray-900 dark:text-white sticky top-0 z-30 w-full`}
    >
      <div className="flex flex-col gap-0.5 min-w-0 sm:ml-12 md:ml-12 lg:ml-4 ">
        <h1 className="text-base sm:text-lg font-semibold truncate max-w-[150px] sm:max-w-[200px]">
          {userData?.role || userName}
        </h1>
        <p className="md:text-base text-xs text-gray-500 dark:text-gray-400 ">
          {localTime}
        </p>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        <div className="relative">
          <NotificationBell />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </div>
        <ThemeToggle />
        <div className="relative" ref={profileRef}>
          <div
            className="flex items-center gap-2 cursor-pointer p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => setProfileDropdown((prev) => !prev)}
            aria-label="Toggle profile menu"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-600">
              <img
                src={profileImage}
                alt={userData?.name || userName}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="hidden sm:block truncate max-w-[100px] text-sm">
              {userData?.name || userName}
            </span>
          </div>
          {profileDropdown && (
              <div
                  className="absolute right-0 mt-2 min-w-48 bg-white rounded-xl shadow-2xl z-50 p-2 dark:bg-[#B7B7B7]">
                {/* Change Password */}
                <button
                    onClick={()=>setShowPasswordModal(true)}
                    className="flex items-center gap-2 w-full px-4 py-3 text-left text-sm font-medium
               text-teal-900   hover:bg-teal-200 dark:hover:bg-teal-800 dark:hover:text-white dark:text-gray-800
               rounded-xl transition-colors whitespace-nowrap"
                >
                  <Key className="h-5 w-5"/>
                  Parolni o‘zgartirish
                </button>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    disabled={loading}
                    className={`flex items-center gap-2 w-full px-4 py-3 mt-1 text-left text-sm font-medium 
                text-teal-900 hover:bg-teal-200 dark:hover:bg-teal-800 dark:hover:text-white dark:text-gray-800  
                rounded-xl transition-colors ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {loading ? (
                      <>
                        <Loader2 className="animate-spin h-5 w-5"/>
                        Loading...
                      </>
                  ) : (
                      <>
                        <LogOut className="h-5 w-5"/>
                        Chiqish
                      </>
                  )}
                </button>
              </div>

          )}
        </div>
      </div>


    </header>
  );
};

export default Navbar;