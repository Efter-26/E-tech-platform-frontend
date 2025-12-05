'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import Link from 'next/link';

function AdminDashboard() {
  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-5xl font-bold text-gray-900 mb-2">Admin Dashboard 👨‍💼</h1>
            <p className="text-gray-600 text-lg">Manage your academy efficiently</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            <Link
              href="/admin/analytics"
              className="bg-white rounded-2xl shadow-lg p-8 card-hover border-2 border-emerald-100 animate-fadeIn group"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📊</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">Analytics Dashboard</h2>
              <p className="text-gray-600 leading-relaxed">View enrollment statistics, trends, and insightful charts</p>
            </Link>

            <Link
              href="/admin/courses"
              className="bg-white rounded-2xl shadow-lg p-8 card-hover border-2 border-emerald-100 animate-fadeIn group"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">📚</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">Course Management</h2>
              <p className="text-gray-600 leading-relaxed">Create, edit, and manage all your courses</p>
            </Link>

            <Link
              href="/admin/enrollments"
              className="bg-white rounded-2xl shadow-lg p-8 card-hover border-2 border-emerald-100 animate-fadeIn group"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">👥</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">Enrollment Management</h2>
              <p className="text-gray-600 leading-relaxed">View and manage student enrollments</p>
            </Link>

            <Link
              href="/admin/assignments"
              className="bg-white rounded-2xl shadow-lg p-8 card-hover border-2 border-emerald-100 animate-fadeIn group"
              style={{ animationDelay: '0.3s' }}
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">✅</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">Assignment Review</h2>
              <p className="text-gray-600 leading-relaxed">Review and grade submitted assignments</p>
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default AdminDashboard;

