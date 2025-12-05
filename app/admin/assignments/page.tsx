'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface Assignment {
  _id: string;
  student: {
    name: string;
    email: string;
  };
  course: {
    title: string;
  };
  moduleTitle: string;
  moduleIndex: number;
  submissionLink: string;
  submittedAt: string;
  status: string;
}

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/assignments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssignments(response.data);
    } catch (error) {
      console.error('Failed to fetch assignments:', error);
      alert('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (assignmentId: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/admin/assignments/${assignmentId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Status updated successfully!');
      fetchAssignments();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-5xl font-bold text-gray-900 mb-2">Assignment Review ✅</h1>
            <p className="text-gray-600 text-lg">Review and grade student submissions</p>
          </div>

          {loading ? (
            <div className="text-center py-16 animate-fadeIn">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
              <p className="mt-6 text-emerald-700 text-lg font-medium">Loading assignments...</p>
            </div>
          ) : assignments.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-2 border-emerald-100 animate-fadeIn">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-700 text-xl font-medium">No assignments submitted yet</p>
              <p className="text-gray-500 mt-2">Submissions will appear here once students submit their work</p>
            </div>
          ) : (
            <div className="space-y-8">
              {assignments.map((assignment, index) => (
                <div key={assignment._id} className="bg-white rounded-2xl shadow-lg p-8 border-2 border-emerald-100 card-hover animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="mb-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                          📚 {assignment.course.title}
                        </h3>
                        <p className="text-lg text-gray-700 font-semibold mb-4">
                          📖 {assignment.moduleTitle}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-xl font-bold text-sm ${
                          assignment.status === 'approved'
                            ? 'bg-green-100 text-green-700 border-2 border-green-300'
                            : assignment.status === 'rejected'
                            ? 'bg-red-100 text-red-700 border-2 border-red-300'
                            : 'bg-yellow-100 text-yellow-700 border-2 border-yellow-300'
                        }`}
                      >
                        {assignment.status === 'approved' ? '✅ Approved' : assignment.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                        <p className="text-sm font-semibold text-gray-600 mb-1">👤 Student</p>
                        <p className="font-bold text-gray-900">{assignment.student.name}</p>
                        <p className="text-sm text-gray-600">{assignment.student.email}</p>
                      </div>
                      
                      <div className="bg-teal-50 p-4 rounded-xl border border-teal-200">
                        <p className="text-sm font-semibold text-gray-600 mb-1">📅 Submitted</p>
                        <p className="font-bold text-gray-900">{new Date(assignment.submittedAt).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">{new Date(assignment.submittedAt).toLocaleTimeString()}</p>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl border-2 border-emerald-200 mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">🔗 Submission Link</p>
                      <a
                        href={assignment.submissionLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 hover:text-emerald-700 font-semibold hover:underline break-all transition-all"
                      >
                        {assignment.submissionLink}
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-4 border-t-2 border-emerald-100">
                    <button
                      onClick={() => handleUpdateStatus(assignment._id, 'approved')}
                      className="flex-1 min-w-[150px] bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                    >
                      ✅ Approve
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(assignment._id, 'rejected')}
                      className="flex-1 min-w-[150px] bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-red-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                    >
                      ❌ Reject
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(assignment._id, 'pending')}
                      className="flex-1 min-w-[150px] bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-6 py-3 rounded-xl hover:from-yellow-600 hover:to-yellow-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                    >
                      ⏳ Pending
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

