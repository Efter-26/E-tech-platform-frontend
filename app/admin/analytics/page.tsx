'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ChartData {
  date: string;
  enrollments: number;
}

interface Statistics {
  totalEnrollments: number;
  totalCourses: number;
  totalStudents: number;
  recentEnrollments: number;
  period: number;
}

interface CourseStat {
  courseTitle: string;
  enrollmentCount: number;
}

export default function AnalyticsPage() {
  const [enrollmentData, setEnrollmentData] = useState<ChartData[]>([]);
  const [courseStats, setCourseStats] = useState<CourseStat[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch enrollment analytics
      const enrollmentRes = await axios.get(`${API_URL}/analytics/enrollments`, {
        params: { days },
        headers,
      });
      setEnrollmentData(enrollmentRes.data.chartData);
      setStatistics(enrollmentRes.data.statistics);

      // Fetch course statistics
      const courseRes = await axios.get(`${API_URL}/analytics/courses`, { headers });
      setCourseStats(courseRes.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      alert('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole="admin">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
            <p className="mt-6 text-emerald-700 text-lg font-medium">Loading analytics...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8 animate-fadeIn">
            <div>
              <h1 className="text-5xl font-bold text-gray-900 mb-2">Analytics Dashboard 📊</h1>
              <p className="text-gray-600 text-lg">Track your academy's performance</p>
            </div>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="px-5 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700 font-semibold transition-all"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={180}>Last 180 days</option>
            </select>
          </div>

          {/* Statistics Cards */}
          {statistics && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl shadow-lg p-6 border-2 border-emerald-100 card-hover animate-fadeIn">
                <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">📚 Total Enrollments</h3>
                <p className="text-4xl font-bold text-emerald-600">{statistics.totalEnrollments}</p>
              </div>
              <div className="bg-gradient-to-br from-white to-teal-50 rounded-2xl shadow-lg p-6 border-2 border-teal-100 card-hover animate-fadeIn" style={{ animationDelay: '0.1s' }}>
                <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">🎓 Total Courses</h3>
                <p className="text-4xl font-bold text-teal-600">{statistics.totalCourses}</p>
              </div>
              <div className="bg-gradient-to-br from-white to-green-50 rounded-2xl shadow-lg p-6 border-2 border-green-100 card-hover animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">👥 Total Students</h3>
                <p className="text-4xl font-bold text-green-600">{statistics.totalStudents}</p>
              </div>
              <div className="bg-gradient-to-br from-white to-emerald-50 rounded-2xl shadow-lg p-6 border-2 border-emerald-100 card-hover animate-fadeIn" style={{ animationDelay: '0.3s' }}>
                <h3 className="text-sm font-semibold text-gray-600 mb-2">
                  ⭐ Recent ({days} days)
                </h3>
                <p className="text-4xl font-bold text-emerald-600">{statistics.recentEnrollments}</p>
              </div>
            </div>
          )}

          {/* Enrollment Chart */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border-2 border-emerald-100 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              📈 Enrollments Over Time
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={enrollmentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                <XAxis dataKey="date" stroke="#059669" />
                <YAxis stroke="#059669" />
                <Tooltip contentStyle={{ backgroundColor: '#f0fdf4', border: '2px solid #10b981', borderRadius: '12px' }} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="Enrollments"
                  dot={{ fill: '#10b981', r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Courses Chart */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-emerald-100 animate-fadeIn">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">🏆 Top Courses by Enrollment</h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={courseStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                <XAxis dataKey="courseTitle" angle={-45} textAnchor="end" height={100} stroke="#059669" />
                <YAxis stroke="#059669" />
                <Tooltip contentStyle={{ backgroundColor: '#f0fdf4', border: '2px solid #10b981', borderRadius: '12px' }} />
                <Legend />
                <Bar dataKey="enrollmentCount" fill="url(#colorGradient)" name="Enrollments" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6ee7b7" stopOpacity={1} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

