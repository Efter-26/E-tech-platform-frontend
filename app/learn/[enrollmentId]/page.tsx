'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';
import api from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface Lesson {
  index: number;
  title: string;
  videoLink: string;
  completed: boolean;
}

export default function LearnPage() {
  const params = useParams();
  const [enrollment, setEnrollment] = useState<any>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchEnrollmentData();
  }, [params.enrollmentId]);

  const fetchEnrollmentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/enrollments/${params.enrollmentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = response.data;
      setEnrollment(data);

      // Create lessons from syllabus and video links
      const course = data.course;
      if (course && course.syllabus) {
        const lessonList = course.syllabus.map((item: string, idx: number) => ({
          index: idx,
          title: item,
          videoLink: course.videoLinks?.[idx] || '',
          completed: data.completedLessons?.includes(idx) || false,
        }));
        setLessons(lessonList);
      }
    } catch (error) {
      console.error('Failed to fetch enrollment:', error);
      alert('Failed to load course data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async (lessonIndex: number) => {
    if (submitting) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/enrollments/mark-completed`,
        {
          enrollmentId: enrollment._id,
          lessonIndex,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state
      setLessons((prev) =>
        prev.map((lesson) =>
          lesson.index === lessonIndex ? { ...lesson, completed: true } : lesson
        )
      );

      // Refresh enrollment data
      await fetchEnrollmentData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to mark lesson as completed');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateProgress = () => {
    if (lessons.length === 0) return 0;
    const completed = lessons.filter((l) => l.completed).length;
    return Math.round((completed / lessons.length) * 100);
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole="student">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
            <p className="mt-6 text-emerald-700 text-lg font-medium">Loading course...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!enrollment || lessons.length === 0) {
    return (
      <ProtectedRoute requiredRole="student">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
            <div className="text-6xl mb-4">❌</div>
            <p className="text-gray-700 text-xl font-medium">Course not found</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const currentLessonData = lessons[currentLesson];

  return (
    <ProtectedRoute requiredRole="student">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 bg-white rounded-2xl shadow-lg p-6 border-2 border-emerald-100 animate-fadeIn">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              📖 {enrollment.course?.title}
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
                  <span>📊 Course Progress</span>
                  <span className="text-emerald-600">{calculateProgress()}%</span>
                </div>
                <div className="w-full bg-emerald-200 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${calculateProgress()}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Lesson List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-emerald-100 animate-slideIn sticky top-20">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  📚 Lessons
                </h2>
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {lessons.map((lesson, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentLesson(idx)}
                      className={`w-full text-left p-4 rounded-xl transition-all font-medium ${
                        currentLesson === idx
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg scale-105'
                          : lesson.completed
                          ? 'bg-green-100 text-green-900 hover:bg-green-200 border border-green-300'
                          : 'bg-gray-50 text-gray-700 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-bold">{idx + 1}.</span>
                          <span>{lesson.title}</span>
                        </span>
                        {lesson.completed && (
                          <span className={`text-lg ${currentLesson === idx ? 'text-white' : 'text-green-600'}`}>✓</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Video Player */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-emerald-100 animate-fadeIn">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {currentLessonData.title}
                </h2>

                {currentLessonData.videoLink ? (
                  <div className="mb-6">
                    <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
                      <iframe
                        src={currentLessonData.videoLink}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 aspect-video bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex items-center justify-center shadow-lg">
                    <div className="text-center">
                      <div className="text-5xl mb-2">🎥</div>
                      <p className="text-gray-600 font-medium">No video available for this lesson</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 mb-6">
                  <button
                    onClick={() => handleMarkCompleted(currentLessonData.index)}
                    disabled={currentLessonData.completed || submitting}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg ${
                      currentLessonData.completed
                        ? 'bg-green-100 text-green-700 cursor-not-allowed border-2 border-green-300'
                        : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700 transform hover:scale-105'
                    } disabled:opacity-50`}
                  >
                    {currentLessonData.completed
                      ? '✓ Completed'
                      : submitting
                      ? '🔄 Marking...'
                      : '✅ Mark as Completed'}
                  </button>

                  {currentLesson > 0 && (
                    <button
                      onClick={() => setCurrentLesson(currentLesson - 1)}
                      className="px-6 py-3 border-2 border-emerald-300 text-emerald-700 rounded-xl hover:bg-emerald-50 font-semibold transition-all"
                    >
                      ← Previous
                    </button>
                  )}

                  {currentLesson < lessons.length - 1 && (
                    <button
                      onClick={() => setCurrentLesson(currentLesson + 1)}
                      className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-emerald-700 font-semibold shadow-md hover:shadow-lg transition-all transform hover:scale-105"
                    >
                      Next →
                    </button>
                  )}
                </div>

                <div className="mt-6 pt-6 border-t-2 border-emerald-100">
                  <Link
                    href={`/learn/${params.enrollmentId}/assignments`}
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 font-semibold text-lg hover:underline transition-all"
                  >
                    📝 View Assignments & Quizzes →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

