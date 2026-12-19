"use client";

import React, { createContext, useContext, useState } from "react";
import { AdminSidebar } from "./AdminSidebar";

const AdminSidebarContext = createContext<() => void>(() => {});

export function useAdminSidebar() {
  return useContext(AdminSidebarContext);
}

export function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AdminSidebarContext.Provider value={() => setSidebarOpen(true)}>
      <div className="min-h-screen bg-[#F4F1EA] text-charcoal flex">
        {/* Fixed Desktop & Slide-out Mobile Sidebar */}
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </AdminSidebarContext.Provider>
  );
}
