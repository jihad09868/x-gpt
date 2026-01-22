import React from 'react';
import { ChatSession } from '../types';
import { SquarePen, Trash2, Moon, Sun, PanelLeftClose, Menu, Settings, ChevronLeft } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  toggleSidebar,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isDarkMode,
  toggleTheme,
  onOpenSettings,
}) => {
  return (
    <>
      {/* Mobile Overlay - Closes sidebar on click */}
      <div
        className={`fixed inset-0 bg-black/50 z-20 transition-opacity duration-300 ease-in-out md:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={toggleSidebar}
      />

      {/* Sidebar Container */}
      <div
        className={`fixed inset-y-0 left-0 z-30 flex flex-col w-[260px] bg-white dark:bg-[#212121] transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } border-r border-gray-300 dark:border-white/10`}
      >
        {/* Header / New Chat */}
        <div className="p-3 flex items-center justify-between">
            <button
            onClick={onNewChat}
            className="flex-1 flex items-center justify-between px-3 py-2 text-sm text-gray-700 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] rounded-lg transition-colors text-left border border-transparent hover:border-gray-200 dark:hover:border-white/5"
            >
            <span className="flex items-center gap-2 font-medium">
                <SquarePen size={16} />
                New Chat
            </span>
            </button>
            <button onClick={toggleSidebar} className="ml-2 p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] rounded-lg md:hidden">
                <PanelLeftClose size={20}/>
            </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1 custom-scrollbar">
          <div className="text-xs font-semibold text-gray-500 dark:text-gray-500 px-2 py-2 uppercase tracking-wider">
            History
          </div>
          {sessions.length === 0 ? (
            <div className="text-sm text-gray-400 px-2 text-center mt-4 italic">No chats yet.</div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`group flex items-center gap-3 px-3 py-3 text-sm rounded-lg cursor-pointer transition-colors relative ${
                  currentSessionId === session.id
                    ? 'bg-gray-100 dark:bg-[#2f2f2f] text-gray-900 dark:text-gray-100 font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2f2f2f]'
                }`}
              >
                <span className="truncate flex-1">{session.title}</span>
                <button
                  onClick={(e) => onDeleteSession(session.id, e)}
                  className={`absolute right-2 opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 transition-all rounded hover:bg-gray-300 dark:hover:bg-black/50 ${currentSessionId === session.id ? 'opacity-100' : ''}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 dark:border-white/10 space-y-1">
           <button
            onClick={onOpenSettings}
            className="flex items-center gap-3 w-full px-3 py-3 text-sm text-gray-700 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] rounded-lg transition-colors"
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 w-full px-3 py-3 text-sm text-gray-700 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] rounded-lg transition-colors"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
           <button
            onClick={toggleSidebar}
            className="hidden md:flex items-center gap-3 w-full px-3 py-3 text-sm text-gray-500 hover:bg-gray-100 dark:hover:bg-[#2f2f2f] rounded-lg transition-colors mt-2"
          >
            <ChevronLeft size={18} />
            <span>Collapse</span>
          </button>
        </div>
      </div>

      {/* Toggle Button (Visible when sidebar is closed on desktop) */}
      {!isOpen && (
        <div className="hidden md:flex fixed top-4 left-4 z-30">
             <button 
                onClick={toggleSidebar}
                className="p-2 bg-white dark:bg-[#2f2f2f] hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
             >
                <Menu size={24} />
             </button>
        </div>
      )}
    </>
  );
};

export default Sidebar;