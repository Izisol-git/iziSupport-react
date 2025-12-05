import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Bell, Phone, Ticket, Menu, X, Kanban, Home ,MessageSquareText  } from "lucide-react";
import { BiSolidCategory } from "react-icons/bi";
import {useAuth} from "@/context/AuthContext.tsx";
import type { LucideProps } from "lucide-react";

interface SidebarItem {
  id: string;
  icon?: React.ComponentType<LucideProps>;
  label: string;
  path: string;
  isAdmin:boolean;
}



interface SidebarProps {
  className?: string;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar: React.FC<SidebarProps> = ({ className = "", isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {discussion , user} = useAuth()


  // console.log(discussion);

  const sidebarItems: SidebarItem[] = [
    { id: "home", icon: Home, label: "Home", path: "/dashboard" , isAdmin:false},
    { id: "profile", icon: User, label: "Users", path: "/users" , isAdmin:false },
    { id: "notification", icon: Bell, label: "Notification", path: "/notification" , isAdmin:true},
    { id: "contact", icon: Phone, label: "Contact", path: "/contact" , isAdmin:false},
    { id: "add-ticket", icon: Ticket, label: "Add Ticket", path: "/add-ticket" , isAdmin:true},
    { id: "team", icon: Kanban, label: "Team", path: "/team" , isAdmin:true},
    { id: "category", icon: BiSolidCategory, label: "Category", path: "/category" , isAdmin:false},
    { id: "department", icon: BiSolidCategory, label: "Department", path: "/department" , isAdmin:false},
    { id: "chat", icon: MessageSquareText, label: "Chat", path: "/chat" , isAdmin:true}
  ];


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
        className={`fixed top-3 left-4 ${isOpen ? "hidden" : "block"}  z-50 lg:hidden text-gray-900 bg-white rounded-md p-2 border border-gray-200 hover:bg-gray-100 transition-colors `}
        onClick={() => setIsOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu size={28} />
      </button>

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200
          flex flex-col z-40 transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:fixed lg:translate-x-0 lg:block ${className} dark:bg-bgDarkTwo dark:border-none`}
      >
        <div className="p-4 flex items-center justify-between   border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">I</span>
            </div>
            <span className="text-xl font-bold text-gray-900  dark:text-gray-300">IziSupport</span>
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
            {sidebarItems.map(({ id, icon: Icon, label, path , isAdmin }) => {
              const isActive = activeItem === id;
              if (isAdmin && user?.role !== "superadmin") {
                return (
                    <li key={id}>
                      <button
                          onClick={() => handleItemClick(path)}
                          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors duration-200
                      text-base font-medium   
                      ${
                              isActive
                                  ? "bg-teal-50 dark:bg-teal-900 text-teal-600 font-semibold dark:text-gray-300"
                                  : "text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:text-gray-300"
                          }`}
                          aria-current={isActive ? "page" : undefined}
                      >
                        {Icon && (
                            <Icon
                                size={24}
                                className={isActive ? "text-teal-600 dark:text-gray-300" : "text-gray-500 dark:text-gray-300"}
                            />
                        )}
                        <span>{label}</span>
                        {
                          (id === 'team' && discussion?.unread_count?.discussion?.total !== 0  && (< div className=" w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto ">{discussion?.unread_count?.discussion?.total}</div>))
                        }
                        {
                          (id === 'chat' && discussion?.unread_count?.conversations && discussion?.unread_count?.conversations?.total !== 0  && (< div className=" w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto ">{discussion?.unread_count?.conversations?.total}</div>))
                        }
                        { (isActive &&  id !== 'team' && id !== 'chat' ) && (
                            <div className="ml-auto w-2 h-2 bg-teal-500 rounded-full"></div>
                        )}
                      </button>
                    </li>
                );
              }else if (user?.role === "superadmin") {
                return (
                    <li key={id}>
                      <button
                          onClick={() => handleItemClick(path)}
                          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors duration-200
                      text-base font-medium   
                      ${
                              isActive
                                  ? "bg-teal-50 dark:bg-teal-900 text-teal-600 font-semibold dark:text-gray-300"
                                  : "text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:text-gray-300"
                          }`}
                          aria-current={isActive ? "page" : undefined}
                      >
                        {Icon && (
                            <Icon
                                size={24}
                                className={isActive ? "text-teal-600 dark:text-gray-300" : "text-gray-500 dark:text-gray-300"}
                            />
                        )}
                        <span>{label}</span>
                        {
                          (id === 'team' && discussion?.unread_count?.discussion?.total !== 0  && (< div className=" w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto ">{discussion?.unread_count?.discussion?.total}</div>))
                        }
                        {
                          (id === 'chat' && discussion?.unread_count?.conversations && discussion?.unread_count?.conversations?.total !== 0  && (< div className=" w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto ">{discussion?.unread_count?.conversations?.total}</div>))
                        }
                        { (isActive &&  id !== 'team' && id !== 'chat' ) && (
                            <div className="ml-auto w-2 h-2 bg-teal-500 rounded-full"></div>
                        )}
                      </button>
                    </li>
                );
              }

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