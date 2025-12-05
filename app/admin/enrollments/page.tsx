'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface Enrollment {
  _id: string;
  student: {
    _id: string;
    name: string;
    email: string;
  };
  course: {
    _id: string;
    title: string;
  };
  batch?: {
    _id: string;
    name: string;
  };
  createdAt: string;
  progress: number;
}

export default function AdminEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetchCourses();
    fetchEnrollments();
  }, [selectedCourse, selectedBatch]);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(response.data.courses || response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const token = localStorage.getItem('token');
      const params: any = {};
      if (selectedCourse) params.courseId = selectedCourse;
      if (selectedBatch) params.batchId = selectedBatch;

      const response = await axios.get(`${API_URL}/admin/enrollments`, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnrollments(response.data);
    } catch (error) {
      console.error('Failed to fetch enrollments:', error);
      alert('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-5xl font-bold text-gray-900 mb-2">Enrollment Management 👥</h1>
            <p className="text-gray-600 text-lg">Monitor and manage student enrollments</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border-2 border-emerald-100 animate-slideIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">🔍 Filter by Course</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => {
                    setSelectedCourse(e.target.value);
                    setSelectedBatch('');
                  }}
                  className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                >
                  <option value="">All Courses</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Filter by Batch</label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all disabled:opacity-50"
                  disabled={!selectedCourse}
                >
                  <option value="">All Batches</option>
                  {selectedCourse &&
                    courses
                      .find((c) => c._id === selectedCourse)
                      ?.batches?.map((batch: any) => (
                        <option key={batch._id} value={batch._id}>
                          {batch.name}
                        </option>
                      ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 animate-fadeIn">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
              <p className="mt-6 text-emerald-700 text-lg font-medium">Loading enrollments...</p>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-2 border-emerald-100 animate-fadeIn">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-700 text-xl font-medium">No enrollments found</p>
              <p className="text-gray-500 mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-emerald-100 animate-fadeIn">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-emerald-200">
                  <thead className="bg-gradient-to-r from-emerald-500 to-teal-500">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                        👤 Student
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                        📚 Course
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                        📅 Batch
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                        📊 Progress
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                        🗓️ Enrolled At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-emerald-100">
                    {enrollments.map((enrollment, index) => (
                      <tr key={enrollment._id} className="hover:bg-emerald-50 transition-colors" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-bold text-gray-900">
                              {enrollment.student.name}
                            </div>
                            <div className="text-sm text-gray-600">{enrollment.student.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">{enrollment.course.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-full">
                            {enrollment.batch?.name || 'No batch'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-emerald-200 rounded-full h-3 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full transition-all duration-500"
                                style={{ width: `${enrollment.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-bold text-emerald-600">{enrollment.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                          {enrollment.createdAt ? new Date(enrollment.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

