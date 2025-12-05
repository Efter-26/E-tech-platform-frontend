'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface Assignment {
  _id: string;
  moduleIndex: number;
  moduleTitle: string;
  submissionLink?: string;
  submittedAt?: string;
  status?: string;
}

interface Quiz {
  _id: string;
  moduleIndex: number;
  moduleTitle: string;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
  }>;
  score?: number;
  submitted?: boolean;
}

export default function AssignmentsPage() {
  const params = useParams();
  const [enrollment, setEnrollment] = useState<any>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeTab, setActiveTab] = useState<'assignments' | 'quizzes'>('assignments');
  const [loading, setLoading] = useState(true);
  const [submittingAssignment, setSubmittingAssignment] = useState<string | null>(null);
  const [assignmentLink, setAssignmentLink] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<{ [key: string]: number }>({});
  const [submittingQuiz, setSubmittingQuiz] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [params.enrollmentId]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const enrollmentRes = await axios.get(
        `${API_URL}/enrollments/${params.enrollmentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEnrollment(enrollmentRes.data);

      // Fetch assignments
      const assignmentsRes = await axios.get(
        `${API_URL}/assignments/enrollment/${params.enrollmentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAssignments(assignmentsRes.data);

      // Fetch quizzes
      const quizzesRes = await axios.get(
        `${API_URL}/quizzes/enrollment/${params.enrollmentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQuizzes(quizzesRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAssignment = async (assignmentId: string) => {
    if (!assignmentLink.trim()) {
      alert('Please provide a submission link');
      return;
    }

    setSubmittingAssignment(assignmentId);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/assignments/${assignmentId}/submit`,
        { submissionLink: assignmentLink },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Assignment submitted successfully!');
      setAssignmentLink('');
      await fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmittingAssignment(null);
    }
  };

  const handleSubmitQuiz = async (quizId: string) => {
    const quiz = quizzes.find((q) => q._id === quizId);
    if (!quiz) return;

    // Check if all questions are answered
    const allAnswered = quiz.questions.every((_, idx) => quizAnswers[`${quizId}-${idx}`] !== undefined);
    if (!allAnswered) {
      alert('Please answer all questions');
      return;
    }

    setSubmittingQuiz(quizId);
    try {
      const token = localStorage.getItem('token');
      const answers = quiz.questions.map((_, idx) => quizAnswers[`${quizId}-${idx}`]);
      const response = await axios.post(
        `${API_URL}/quizzes/${quizId}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Quiz submitted! Your score: ${response.data.score}/${quiz.questions.length}`);
      await fetchData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmittingQuiz(null);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole="student">
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 py-12 text-center animate-fadeIn">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
            <p className="mt-6 text-emerald-700 text-lg font-medium">Loading...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="student">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 animate-fadeIn">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              📚 {enrollment?.course?.title}
            </h1>
            <p className="text-gray-600 text-lg">Assignments & Quizzes</p>
          </div>

          <div className="flex gap-4 mb-8 bg-white rounded-2xl shadow-lg p-2 border-2 border-emerald-100 animate-slideIn">
            <button
              onClick={() => setActiveTab('assignments')}
              className={`flex-1 px-6 py-3 font-semibold rounded-xl transition-all ${
                activeTab === 'assignments'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-emerald-50'
              }`}
            >
              📝 Assignments
            </button>
            <button
              onClick={() => setActiveTab('quizzes')}
              className={`flex-1 px-6 py-3 font-semibold rounded-xl transition-all ${
                activeTab === 'quizzes'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-emerald-50'
              }`}
            >
              ❓ Quizzes
            </button>
          </div>

          {activeTab === 'assignments' && (
            <div className="space-y-8">
              {assignments.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-2 border-emerald-100 animate-fadeIn">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-gray-700 text-xl font-medium">No assignments available</p>
                  <p className="text-gray-500 mt-2">Complete lessons to unlock assignments</p>
                </div>
              ) : (
                assignments.map((assignment, index) => (
                  <div key={assignment._id} className="bg-white rounded-2xl shadow-lg p-8 border-2 border-emerald-100 card-hover animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      📄 {assignment.moduleTitle}
                    </h3>
                    <p className="text-gray-600 mb-6 font-semibold">
                      📚 Module {assignment.moduleIndex + 1}
                    </p>

                    {assignment.submittedAt ? (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
                        <p className="text-green-800 font-bold mb-3 text-lg flex items-center gap-2">
                          ✅ Submitted Successfully
                        </p>
                        <div className="bg-white rounded-lg p-4 mb-3">
                          <p className="text-sm text-gray-600 mb-1">Submitted on</p>
                          <p className="text-gray-900 font-semibold">{new Date(assignment.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="bg-white rounded-lg p-4 mb-3">
                          <p className="text-sm text-gray-600 mb-2">Submission Link</p>
                          <a href={assignment.submissionLink} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:text-emerald-700 font-semibold hover:underline break-all transition-all">
                            {assignment.submissionLink}
                          </a>
                        </div>
                        {assignment.status && (
                          <div className="bg-white rounded-lg p-4">
                            <p className="text-sm text-gray-600 mb-1">Status</p>
                            <span className={`inline-block px-4 py-2 rounded-lg font-bold ${
                              assignment.status === 'approved' ? 'bg-green-100 text-green-700' :
                              assignment.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {assignment.status === 'approved' ? '✅ Approved' : assignment.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border-2 border-emerald-200">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          📎 Submit your assignment
                        </label>
                        <input
                          type="text"
                          value={assignmentLink}
                          onChange={(e) => setAssignmentLink(e.target.value)}
                          placeholder="Enter Google Drive link or paste your answer"
                          className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4 text-gray-700 transition-all"
                        />
                        <button
                          onClick={() => handleSubmitAssignment(assignment._id)}
                          disabled={submittingAssignment === assignment._id}
                          className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 font-semibold text-lg"
                        >
                          {submittingAssignment === assignment._id ? '🔄 Submitting...' : '🚀 Submit Assignment'}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div className="space-y-8">
              {quizzes.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center border-2 border-emerald-100 animate-fadeIn">
                  <div className="text-6xl mb-4">❓</div>
                  <p className="text-gray-700 text-xl font-medium">No quizzes available</p>
                  <p className="text-gray-500 mt-2">Complete lessons to unlock quizzes</p>
                </div>
              ) : (
                quizzes.map((quiz, index) => (
                  <div key={quiz._id} className="bg-white rounded-2xl shadow-lg p-8 border-2 border-emerald-100 card-hover animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      🎯 {quiz.moduleTitle}
                    </h3>
                    <p className="text-gray-600 mb-6 font-semibold">
                      📚 Module {quiz.moduleIndex + 1}
                    </p>

                    {quiz.submitted && quiz.score !== undefined ? (
                      <div className="bg-gradient-to-r from-blue-50 to-teal-50 border-2 border-blue-300 rounded-xl p-6">
                        <p className="text-blue-800 font-bold text-xl mb-2 flex items-center gap-2">
                          🎉 Quiz Completed!
                        </p>
                        <div className="bg-white rounded-lg p-4 mt-4">
                          <p className="text-sm text-gray-600 mb-1">Your Score</p>
                          <p className="text-3xl font-bold text-blue-600">
                            {quiz.score}/{quiz.questions.length}
                          </p>
                          <div className="w-full bg-blue-200 rounded-full h-3 mt-3 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-teal-500 h-3 rounded-full transition-all duration-500"
                              style={{ width: `${(quiz.score / quiz.questions.length) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {quiz.questions.map((question, qIdx) => (
                          <div key={qIdx} className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl border-2 border-emerald-200">
                            <p className="font-bold text-gray-900 mb-4 text-lg">
                              {qIdx + 1}. {question.question}
                            </p>
                            <div className="space-y-3">
                              {question.options.map((option, oIdx) => (
                                <label
                                  key={oIdx}
                                  className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                                    quizAnswers[`${quiz._id}-${qIdx}`] === oIdx
                                      ? 'border-emerald-500 bg-emerald-100'
                                      : 'border-gray-200 bg-white hover:bg-emerald-50 hover:border-emerald-300'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`quiz-${quiz._id}-${qIdx}`}
                                    value={oIdx}
                                    checked={quizAnswers[`${quiz._id}-${qIdx}`] === oIdx}
                                    onChange={() =>
                                      setQuizAnswers({
                                        ...quizAnswers,
                                        [`${quiz._id}-${qIdx}`]: oIdx,
                                      })
                                    }
                                    className="mr-4 w-5 h-5 text-emerald-600"
                                  />
                                  <span className="font-medium text-gray-700">{option}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                        <button
                          onClick={() => handleSubmitQuiz(quiz._id)}
                          disabled={submittingQuiz === quiz._id}
                          className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-4 rounded-xl hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 font-bold text-lg mt-6"
                        >
                          {submittingQuiz === quiz._id ? '🔄 Submitting...' : '🚀 Submit Quiz'}
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

