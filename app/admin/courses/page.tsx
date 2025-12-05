'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface Course {
  _id: string;
  title: string;
  description: string;
  instructor: string;
  price: number;
  category: string;
  tags: string[];
  syllabus: string[];
  videoLinks: string[];
}

interface Batch {
  _id?: string;
  name: string;
  startDate: string;
  endDate: string;
}

export default function AdminCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    price: '',
    category: '',
    tags: '',
    syllabus: '',
    videoLinks: '',
  });
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchForm, setBatchForm] = useState({ name: '', startDate: '', endDate: '' });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(response.data.courses || response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      alert('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const courseData = {
        ...formData,
        price: parseFloat(formData.price),
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        syllabus: formData.syllabus.split('\n').map((s) => s.trim()).filter(Boolean),
        videoLinks: formData.videoLinks.split('\n').map((v) => v.trim()).filter(Boolean),
      };

      if (editingCourse) {
        await axios.put(
          `${API_URL}/courses/${editingCourse._id}`,
          courseData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Course updated successfully!');
      } else {
        await axios.post(
          `${API_URL}/courses`,
          courseData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Course created successfully!');
      }

      setShowModal(false);
      resetForm();
      fetchCourses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save course');
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      price: course.price.toString(),
      category: course.category,
      tags: course.tags.join(', '),
      syllabus: course.syllabus.join('\n'),
      videoLinks: course.videoLinks.join('\n'),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Course deleted successfully!');
      fetchCourses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete course');
    }
  };

  const handleAddBatch = async (courseId: string) => {
    if (!batchForm.name || !batchForm.startDate || !batchForm.endDate) {
      alert('Please fill all batch fields');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/courses/${courseId}/batches`,
        batchForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Batch created successfully!');
      setBatchForm({ name: '', startDate: '', endDate: '' });
      fetchCourses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create batch');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      instructor: '',
      price: '',
      category: '',
      tags: '',
      syllabus: '',
      videoLinks: '',
    });
    setEditingCourse(null);
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8 animate-fadeIn">
            <div>
              <h1 className="text-5xl font-bold text-gray-900 mb-2">Course Management 📚</h1>
              <p className="text-gray-600 text-lg">Create and manage your courses</p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-8 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 font-semibold"
            >
              ➕ Create Course
            </button>
          </div>

          {loading ? (
            <div className="text-center py-16 animate-fadeIn">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
              <p className="mt-6 text-emerald-700 text-lg font-medium">Loading courses...</p>
            </div>
          ) : (
            <div className="space-y-8">
              {courses.map((course, index) => (
                <div key={course._id} className="bg-white rounded-2xl shadow-lg p-8 border-2 border-emerald-100 card-hover animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <h3 className="text-3xl font-bold text-gray-900 mb-3">{course.title}</h3>
                      <p className="text-gray-600 leading-relaxed mb-4">{course.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-semibold">👨‍🏫 {course.instructor}</span>
                        <span className="px-4 py-2 bg-teal-100 text-teal-700 rounded-lg font-semibold">💰 ৳{course.price}</span>
                        <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-semibold">📂 {course.category}</span>
                      </div>
                    </div>
                    <div className="flex gap-3 ml-4">
                      <button
                        onClick={() => handleEdit(course)}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-2 rounded-xl hover:from-blue-600 hover:to-blue-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        className="bg-gradient-to-r from-red-500 to-red-600 text-white px-5 py-2 rounded-xl hover:from-red-600 hover:to-red-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>

                  {/* Batch Management */}
                  <div className="mt-6 pt-6 border-t-2 border-emerald-100">
                    <h4 className="font-bold text-gray-900 mb-4 text-lg flex items-center gap-2">📅 Batches</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <input
                        type="text"
                        placeholder="Batch Name"
                        value={batchForm.name}
                        onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                        className="px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                      <input
                        type="date"
                        value={batchForm.startDate}
                        onChange={(e) => setBatchForm({ ...batchForm, startDate: e.target.value })}
                        className="px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                      <input
                        type="date"
                        value={batchForm.endDate}
                        onChange={(e) => setBatchForm({ ...batchForm, endDate: e.target.value })}
                        className="px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                    </div>
                    <button
                      onClick={() => handleAddBatch(course._id)}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                    >
                      ➕ Add Batch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Create/Edit Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
              <div className="bg-white rounded-2xl p-8 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border-2 border-emerald-100 animate-scaleIn">
                <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  {editingCourse ? '✏️ Edit Course' : '➕ Create Course'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📚 Title</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📝 Description</label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">👨‍🏫 Instructor</label>
                      <input
                        type="text"
                        required
                        value={formData.instructor}
                        onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">💰 Price</label>
                      <input
                        type="number"
                        required
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📂 Category</label>
                    <select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700 transition-all"
                    >
                      <option value="">Select a category</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Mobile Development">Mobile Development</option>
                      <option value="Design">Design</option>
                      <option value="Business">Business</option>
                      <option value="Marketing">Marketing</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🏷️ Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      placeholder="Web Development, JavaScript, React"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      📋 Syllabus (one per line)
                    </label>
                    <textarea
                      required
                      value={formData.syllabus}
                      onChange={(e) => setFormData({ ...formData, syllabus: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      rows={5}
                      placeholder="Introduction to React&#10;Components and Props&#10;State Management"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      🎥 Video Links (one per line, YouTube/Vimeo embed URLs)
                    </label>
                    <textarea
                      value={formData.videoLinks}
                      onChange={(e) => setFormData({ ...formData, videoLinks: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      rows={5}
                      placeholder="https://www.youtube.com/embed/VIDEO_ID_1&#10;https://www.youtube.com/embed/VIDEO_ID_2"
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 font-semibold text-lg"
                    >
                      {editingCourse ? '✅ Update' : '✨ Create'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        resetForm();
                      }}
                      className="flex-1 bg-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-400 transition-all font-semibold text-lg"
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

