import React from 'react';
import { getUser, logout } from '../utils/auth';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const user = getUser();
  const backendUrl = "http://localhost:5000";

  return (
    <nav className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-lg">
      <div className="font-bold text-xl tracking-tight">
        <Link to="/">Tsehay Insurance</Link>
      </div>
      <div className="flex items-center space-x-4">
        {user && (
          <div className="flex items-center space-x-2">
            {user.profilePicture?.url ? (
              <img
                src={`${backendUrl}${user.profilePicture.url}`}
                alt={user.fullName || user.name}
                className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-sm"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://ui-avatars.com/api/?name=" + (user.fullName || user.name || "User");
                }}
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-800 flex items-center justify-center border-2 border-white font-bold">
                {(user.fullName || user.name || "U")[0].toUpperCase()}
              </div>
            )}
            <span className="hidden md:inline font-medium">{user.fullName || user.name}</span>
            <span className="text-xs bg-blue-500 px-2 py-0.5 rounded-full uppercase">{user.role}</span>
          </div>
        )}
        {user ? (
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded transition duration-200 text-sm font-semibold"
          >
            Logout
          </button>
        ) : (
          <div className="space-x-4 font-semibold">
            <Link to="/login" className="hover:text-blue-200 transition">Login</Link>
            <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded shadow hover:bg-gray-100 transition">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
