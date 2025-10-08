import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Bell, Phone, Ticket, Menu, X, Kanban, Home ,MessageSquareText  } from "lucide-react";
import { BiSolidCategory } from "react-icons/bi";

interface SidebarItem {
  id: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  path: string;
}

const sidebarItems: SidebarItem[] = [
  { id: "home", icon: Home, label: "Home", path: "/dashboard" },
  { id: "profile", icon: User, label: "Users", path: "/users" },
  { id: "notification", icon: Bell, label: "Notification", path: "/notification" },
  { id: "contact", icon: Phone, label: "Contact", path: "/contact" },
  { id: "add-ticket", icon: Ticket, label: "Add Ticket", path: "/add-ticket" },
  { id: "team", icon: Kanban, label: "Team", path: "/team" },
  { id: "category", icon: BiSolidCategory, label: "Category", path: "/category" },
 { id: "chat", icon: MessageSquareText, label: "Chat", path: "/chat" }
];

interface SidebarProps {
  className?: string;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar: React.FC<SidebarProps> = ({ className = "", isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const activeItem =
    sidebarItems.find((item) => location.pathname.startsWith(item.path))?.id ||
    "profile";

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleItemClick = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <>
      <button
        className={`fixed top-3 left-4 ${isOpen ? "hidden" : "block"}  z-50 lg:hidden text-gray-900 bg-white rounded-md p-2 border border-gray-200 hover:bg-gray-100 transition-colors`}
        onClick={() => setIsOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu size={28} />
      </button>

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200
          flex flex-col z-40 transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:fixed lg:translate-x-0 lg:block ${className}`}
      >
        <div className="p-6 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">I</span>
            </div>
            <span className="text-xl font-bold text-gray-900">IziSupport</span>
          </div>
          <button
            className="lg:hidden text-gray-900 p-2 rounded-md hover:bg-gray-100 transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={28} />
          </button>
        </div>

        <nav className="mt-6 px-4 flex-1 overflow-y-auto">
          <ul className="space-y-2">
            {sidebarItems.map(({ id, icon: Icon, label, path }) => {
              const isActive = activeItem === id;
              return (
                <li key={id}>
                  <button
                    onClick={() => handleItemClick(path)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors duration-200
                      text-base font-medium
                      ${
                        isActive
                          ? "bg-teal-50 dark:bg-teal-900 text-teal-600 font-semibold"
                          : "text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {Icon && (
                      <Icon
                        size={24}
                        className={isActive ? "text-teal-600" : "text-gray-500"}
                      />
                    )}
                    <span>{label}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-teal-500 rounded-full"></div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          aria-hidden="true"
        />
      )}
    </>
  );
};

export default Sidebar;