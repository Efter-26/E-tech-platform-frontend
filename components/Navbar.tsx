'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { logout } from '@/lib/slices/authSlice';

export default function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setIsProfileOpen(false);
    router.push('/');
  };

  // Get user initials for avatar
  const getUserInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <nav className="bg-white shadow-lg backdrop-blur-sm border-b-2 border-emerald-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-emerald-600 hover:text-emerald-700 transition-all hover:scale-105">
              🎓 CourseMaster
            </Link>
          </div>
          <div className="flex items-center space-x-2">
            <Link href="/" className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all font-medium">
              Courses
            </Link>
            {isAuthenticated ? (
              <>
                {user?.role === 'student' ? (
                  <Link
                    href="/dashboard"
                    className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all font-medium"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/admin"
                    className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all font-medium"
                  >
                    Admin Panel
                  </Link>
                )}
                
                {/* Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all group"
                  >
                    {/* Avatar with initials */}
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold shadow-md group-hover:shadow-lg transition-all group-hover:scale-110">
                      {user?.name ? getUserInitials(user.name) : '?'}
                    </div>
                    {/* Dropdown arrow */}
                    <svg
                      className={`w-4 h-4 text-gray-600 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border-2 border-emerald-100 overflow-hidden animate-fadeIn">
                      {/* User Info Section */}
                      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-lg border-2 border-white/30">
                            {user?.name ? getUserInitials(user.name) : '?'}
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold truncate">{user?.name}</p>
                            <p className="text-emerald-50 text-xs font-medium">{user?.email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-2">
                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                          Role: {user?.role === 'admin' ? '👨‍💼 Admin' : '👨‍🎓 Student'}
                        </div>
                        
                        <hr className="my-2 border-emerald-100" />

                        {/* Profile Settings */}
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            router.push('/profile/settings');
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-emerald-50 transition-all font-medium"
                        >
                          <span className="text-xl">⚙️</span>
                          <span>Profile Settings</span>
                        </button>

                        <hr className="my-2 border-emerald-100" />

                        {/* Logout Button */}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-all font-semibold"
                        >
                          <span className="text-xl">🚪</span>
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-700 hover:text-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-50 transition-all font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-5 py-2 rounded-lg hover:from-emerald-600 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

