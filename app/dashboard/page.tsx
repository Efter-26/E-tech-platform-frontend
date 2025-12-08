'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { fetchEnrolledCourses } from '@/lib/slices/courseSlice';

interface Enrollment {
  _id?: string;
  enrollmentId?: string;
  course?: {
    title?: string;
    description?: string;
    syllabus?: string[];
  };
  completedLessons?: number[];
  progress?: number;
}

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { enrolledCourses, loading } = useAppSelector((state) => state.courses);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchEnrolledCourses());
  }, [dispatch]);

  const calculateProgress = (enrollment: Enrollment) => {
    if (!enrollment.completedLessons || !enrollment.course?.syllabus) return 0;
    const total = enrollment.course.syllabus.length;
    const completed = enrollment.completedLessons.length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  return (
    <ProtectedRoute requiredRole="student">
      <div className="min-h-screen bg-linear-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-5xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-gray-600 text-lg">Continue your learning journey</p>
          </div>

          {loading ? (
            <div className="text-center py-16 animate-fadeIn">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
              <p className="mt-6 text-emerald-700 text-lg font-medium">Loading your courses...</p>
            </div>
          ) : enrolledCourses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-xl border-2 border-emerald-100 animate-fadeIn">
              <div className="text-6xl mb-4">📚</div>
              <p className="text-gray-700 text-xl font-medium mb-2">No courses yet</p>
              <p className="text-gray-600 mb-6">You haven&apos;t enrolled in any courses yet. Start learning today!</p>
              <Link
                href="/"
                className="inline-block bg-linear-to-r from-emerald-500 to-emerald-600 text-white px-8 py-4 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 font-semibold text-lg"
              >
                🔍 Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {enrolledCourses.map((enrollment: Enrollment, index: number) => {
                const progress = calculateProgress(enrollment);
                return (
                  <div
                    key={enrollment._id || enrollment.enrollmentId}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover border-2 border-emerald-100 animate-fadeIn"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="bg-linear-to-r from-emerald-400 to-teal-500 h-3"></div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 hover:text-emerald-600 transition-colors">
                        {enrollment.course?.title || 'Course'}
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                        {enrollment.course?.description || ''}
                      </p>

                      <div className="mb-6 bg-emerald-50 p-4 rounded-xl">
                        <div className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
                          <span>📊 Progress</span>
                          <span className="text-emerald-600">{progress}%</span>
                        </div>
                        <div className="w-full bg-emerald-200 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-linear-to-r from-emerald-500 to-teal-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>

                      <Link
                        href={`/learn/${enrollment._id || enrollment.enrollmentId}`}
                        className="block w-full text-center bg-linear-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                      >
                        Continue Learning →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

