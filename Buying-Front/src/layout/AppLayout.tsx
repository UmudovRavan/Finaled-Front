import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandPalette } from '../components/CommandPalette';
import { Modal } from '../components/common';

export const AppLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8F9FA] dark:bg-[#121214] text-slate-800 dark:text-[#F4F4F5] font-sans antialiased transition-colors duration-200">
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenNotification={() => setIsNotificationOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto scroll-smooth">
        <Header />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-7xl w-full mx-auto pb-16">
          <Outlet />
        </main>
      </div>

      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <Modal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        title="Bildirişlər"
        subtitle="Satınalma və təchizat bildirişləri"
      >
        <div className="py-4 text-center text-xs text-slate-500 dark:text-zinc-400">
          Hazırda yeni bildiriş yoxdur.
        </div>
      </Modal>
    </div>
  );
};
