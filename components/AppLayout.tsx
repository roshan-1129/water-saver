import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Leaks from './Leaks';
import Reports from './Reports';
import Settings from './Settings';
import Chatbot from './Chatbot';
import { Page } from '../types';
import { MenuIcon } from './icons';

const AppLayout: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.Dashboard);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case Page.Dashboard:
        return <Dashboard />;
      case Page.Leaks:
        return <Leaks />;
      case Page.Reports:
        return <Reports />;
      case Page.Settings:
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-aqua-fresh dark:bg-dark-bg text-gray-800 dark:text-dark-text">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-sm shadow-md p-4 flex justify-between items-center md:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-aqua-deep dark:text-dark-text">💧 Water Saver AI</span>
          </div>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-aqua-deep dark:text-dark-text">
            <MenuIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-br from-aqua-fresh via-cyan-100 to-teal-100 dark:from-gray-800 dark:via-gray-900 dark:to-black bg-[length:200%_200%] animate-bg-pan">
          {renderPage()}
        </div>
      </main>
      
      <Chatbot />
    </div>
  );
};

export default AppLayout;