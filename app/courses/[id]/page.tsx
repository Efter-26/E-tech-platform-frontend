'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { fetchCourseById, enrollInCourse } from '@/lib/slices/courseSlice';

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentCourse, loading } = useAppSelector((state) => state.courses);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (params.id) {
      dispatch(fetchCourseById(params.id as string));
    }
  }, [params.id, dispatch]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setEnrolling(true);
    try {
      await dispatch(enrollInCourse({
        courseId: currentCourse!._id,
        batchId: selectedBatch || undefined,
      })).unwrap();
      alert('Successfully enrolled in course!');
      router.push('/dashboard');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to enroll';
      alert(errorMessage);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
          <p className="mt-6 text-emerald-700 text-lg font-medium">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="min-h-screen bg-linear-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-gray-700 text-xl font-medium mb-4">Course not found</p>
          <Link href="/" className="text-emerald-600 hover:text-emerald-700 font-semibold hover:underline text-lg">
            ← Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-green-50 to-teal-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-semibold mb-6 transition-all hover:gap-2 gap-1">
          ← Back to Courses
        </Link>

        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 border-2 border-emerald-100 animate-fadeIn">
          <div className="bg-linear-to-r from-emerald-400 to-teal-500 -mx-8 -mt-8 mb-6 px-8 py-6 rounded-t-2xl">
            <h1 className="text-4xl font-bold text-white mb-2">{currentCourse.title}</h1>
            <p className="text-emerald-50 text-lg">{currentCourse.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">👨‍🏫 Instructor</h3>
              <p className="text-lg font-bold text-gray-900">{currentCourse.instructor}</p>
            </div>
            <div className="bg-linear-to-br from-emerald-100 to-teal-100 p-4 rounded-xl border border-emerald-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">💰 Price</h3>
              <p className="text-3xl font-bold text-emerald-600">৳{currentCourse.price}</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">📂 Category</h3>
              <p className="text-lg font-bold text-gray-900">{currentCourse.category}</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">🏷️ Tags</h3>
              <div className="flex flex-wrap gap-2">
                {currentCourse.tags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-emerald-200 text-emerald-800 text-sm font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {currentCourse.batches && currentCourse.batches.length > 0 && (
            <div className="mb-6 bg-teal-50 p-4 rounded-xl border border-teal-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">📅 Available Batches</h3>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700 transition-all"
              >
                <option value="">Select a batch (optional)</option>
                {currentCourse.batches.map((batch) => (
                  <option key={batch._id} value={batch._id}>
                    {batch.name} - Starts: {new Date(batch.startDate).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleEnroll}
            disabled={enrolling}
            className="w-full md:w-auto bg-linear-to-r from-emerald-500 to-emerald-600 text-white px-10 py-4 rounded-xl hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg font-bold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            {enrolling ? '🔄 Enrolling...' : '🚀 Enroll Now'}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-emerald-100 animate-fadeIn">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            📚 Course Syllabus
          </h2>
          <ul className="space-y-3">
            {currentCourse.syllabus?.map((item, idx) => (
              <li key={idx} className="flex items-start bg-emerald-50 p-4 rounded-xl hover:bg-emerald-100 transition-all border border-emerald-200">
                <span className="text-emerald-600 mr-4 font-bold text-lg min-w-[30px]">{idx + 1}.</span>
                <span className="text-gray-700 font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

