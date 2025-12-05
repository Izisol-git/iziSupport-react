import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import { Outlet } from "react-router-dom";

import {ProfileModal} from "@/components/Navbar/ChangePasswordModal.tsx";

const Layout = () => {
  const [isOpen, setIsOpen] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#EFF3FD]">
      <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />

      <div className="flex-1 flex flex-col">
        <div className="fixed top-0 left-0 right-0 h-[60px] bg-white z-30 lg:left-64">
          <Navbar showPasswordModal={showPasswordModal} setShowPasswordModal={setShowPasswordModal} />
        </div>

        <main
          className={`flex-1 pt-[80px] p-4 lg:pl-72  lg:pt-[100px] transition-all duration-300 ${isOpen ? "lg:pl-10  lg:pt-[100px]" : "lg:pl-10  lg:pt-[100px]"
            } min-h-screen bg-[#EFF3FD] dark:bg-bgDark`}
        >
          <Outlet />
        </main>
      </div>
        {
            showPasswordModal && <ProfileModal
                onClose={() => setShowPasswordModal(false)}
                showPasswordModal={showPasswordModal}
            />
        }
    </div>
  );
};

export default Layout;