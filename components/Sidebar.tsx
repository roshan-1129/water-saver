import React from 'react';
import { Page } from '../types';
import { DashboardIcon, LeakIcon, ReportIcon, SettingsIcon, LogoutIcon, CloseIcon } from './icons';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const NavItem: React.FC<{
  page: Page;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ page, currentPage, setCurrentPage, icon, children }) => {
  const isActive = currentPage === page;
  return (
    <li
      onClick={() => setCurrentPage(page)}
      className={`
        flex items-center p-3 my-2 rounded-lg cursor-pointer transition-all duration-300
        ${isActive
          ? 'bg-aqua-light text-aqua-deep shadow-lg dark:bg-aqua-medium dark:text-white'
          : 'text-aqua-fresh hover:bg-aqua-medium/50'
        }
      `}
    >
      {icon}
      <span className="ml-4 font-semibold">{children}</span>
    </li>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen }) => {
  const { signOut } = useAuth();

  return (
    <>
      <div className={`fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsOpen(false)}></div>
      <aside className={`absolute md:relative z-40 flex flex-col w-64 h-full bg-gradient-to-b from-aqua-deep to-aqua-medium text-white p-4 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 dark:from-gray-900 dark:to-gray-800`}>
        <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">💧</span>
                <h1 className="text-xl font-bold">Water Saver AI</h1>
            </div>
            <button onClick={() => setIsOpen(false)} className="md:hidden text-aqua-light">
                <CloseIcon />
            </button>
        </div>
        
        <nav className="flex-1">
          <ul>
            <NavItem page={Page.Dashboard} currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<DashboardIcon />}>
              Dashboard
            </NavItem>
            <NavItem page={Page.Leaks} currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<LeakIcon />}>
              Leaks
            </NavItem>
            <NavItem page={Page.Reports} currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<ReportIcon />}>
              Reports
            </NavItem>
            <NavItem page={Page.Settings} currentPage={currentPage} setCurrentPage={setCurrentPage} icon={<SettingsIcon />}>
              Settings
            </NavItem>
          </ul>
        </nav>

        <div className="mt-auto">
             <button
              onClick={signOut}
              className="flex items-center p-3 my-2 rounded-lg cursor-pointer transition-all duration-300 w-full text-aqua-fresh hover:bg-red-500/50"
            >
              <LogoutIcon />
              <span className="ml-4 font-semibold">Logout</span>
            </button>
            <p className="text-xs text-aqua-light text-center">Every drop counts.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;