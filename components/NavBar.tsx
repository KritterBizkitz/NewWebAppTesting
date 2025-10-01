
import React from 'react';
import { User } from '../types';
import { Icon } from './Icon';

interface NavBarProps {
  user: User | null;
  onLoginClick: () => void;
  onLogout: () => void;
  onNavigate: (view: 'bible' | 'studies' | 'plan') => void;
  currentView: 'bible' | 'studies' | 'plan';
}

const NavLink: React.FC<{ text: string; isActive: boolean; onClick: () => void }> = ({ text, isActive, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-apostolic-gold text-apostolic-blue-900' : 'text-apostolic-blue-200 hover:bg-apostolic-blue-700'}`}>
        {text}
    </button>
);


export const NavBar: React.FC<NavBarProps> = ({ user, onLoginClick, onLogout, onNavigate, currentView }) => {
  return (
    <nav className="bg-apostolic-blue-800 shadow-lg p-4 flex items-center justify-between z-40">
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
            <Icon path="M12 6.253v11.494m-9-5.747h18" className="w-7 h-7 text-apostolic-gold" />
            <h1 className="text-xl font-bold text-white tracking-wider">Apostolic Bible</h1>
        </div>
        <div className="flex items-center space-x-2">
           <NavLink text="Bible Reader" isActive={currentView === 'bible'} onClick={() => onNavigate('bible')} />
           <NavLink text="Study Resources" isActive={currentView === 'studies'} onClick={() => onNavigate('studies')} />
           <NavLink text="Reading Plans" isActive={currentView === 'plan'} onClick={() => onNavigate('plan')} />
        </div>
      </div>
      <div className="flex items-center">
        {user ? (
          <div className="flex items-center space-x-4">
            <span className="text-white">Welcome, {user.username}</span>
            <button onClick={onLogout} className="bg-apostolic-blue-700 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors">
              Logout
            </button>
          </div>
        ) : (
          <button onClick={onLoginClick} className="bg-apostolic-gold hover:opacity-90 text-apostolic-blue-900 font-bold py-2 px-4 rounded">
            Login
          </button>
        )}
      </div>
    </nav>
  );
};
