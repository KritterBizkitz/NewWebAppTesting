
import React, { useState } from 'react';

interface LoginModalProps {
  onLogin: (username: string) => void;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLogin, onClose }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-apostolic-blue-800 p-8 rounded-lg shadow-2xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Sign In or Sign Up</h2>
        <p className="text-center text-apostolic-blue-200 mb-6">Enter a username to save your notes and highlights. If the username exists, you'll be logged in. If not, a new profile will be created.</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="username" className="block text-apostolic-blue-200 text-sm font-bold mb-2">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="shadow appearance-none border rounded w-full py-2 px-3 bg-apostolic-blue-900 border-apostolic-blue-700 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-apostolic-gold"
              placeholder="e.g., Disciple123"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-apostolic-gold hover:opacity-90 text-apostolic-blue-900 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
