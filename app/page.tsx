'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { fetchCourses, setFilters, setPage } from '@/lib/slices/courseSlice';

export default function Home() {
  const dispatch = useAppDispatch();
  const { courses, loading, pagination, filters } = useAppSelector((state) => state.courses);
  const [searchTerm, setSearchTerm] = useState(filters.search);
  const [selectedCategory, setSelectedCategory] = useState(filters.category);
  const [sortBy, setSortBy] = useState(filters.sortBy);

  useEffect(() => {
    dispatch(fetchCourses({
      page: pagination.page,
      limit: pagination.limit,
      search: filters.search,
      category: filters.category,
      sortBy: filters.sortBy,
    }));
  }, [dispatch, pagination.page, pagination.limit, filters.search, filters.category, filters.sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchTerm }));
    dispatch(setPage(1));
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    dispatch(setFilters({ category }));
    dispatch(setPage(1));
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    dispatch(setFilters({ sortBy: sort }));
    dispatch(setPage(1));
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-green-50 to-teal-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-linear-to-r from-emerald-500 to-teal-600 text-white py-16 mb-8 animate-fadeIn">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4 drop-shadow-lg">Discover Your Next Learning Adventure</h1>
          <p className="text-xl text-emerald-50">Transform your future with world-class online courses</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-emerald-100 mb-8 animate-slideIn card-hover">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="🔍 Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-5 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 transition-all"
              />
              <button
                type="submit"
                className="bg-linear-to-r from-emerald-500 to-emerald-600 text-white px-8 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">📚 Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 transition-all"
              >
                <option value="">All Categories</option>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Mobile Development">Mobile Development</option>
                <option value="Design">Design</option>
                <option value="Business">Business</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">🔄 Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 transition-all"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="title">Title: A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Course Grid */}
        {loading ? (
          <div className="text-center py-16 animate-fadeIn">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
            <p className="mt-6 text-emerald-700 text-lg font-medium">Loading amazing courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-emerald-100 animate-fadeIn">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-700 text-xl font-medium">No courses found</p>
            <p className="text-gray-500 mt-2">Try adjusting your filters to find what you&apos;re looking for</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
              {courses.map((course, index) => (
                <div
                  key={course._id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden card-hover border-2 border-emerald-100 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="bg-linear-to-br from-emerald-400 to-teal-500 h-3"></div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 hover:text-emerald-600 transition-colors">{course.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">{course.description}</p>
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-emerald-100">
                      <div>
                        <span className="text-xs text-gray-500 block">👨‍🏫 Instructor</span>
                        <span className="text-sm font-semibold text-gray-700">{course.instructor}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-500 block">Price</span>
                        <span className="text-2xl font-bold text-emerald-600">৳{course.price}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {course.tags?.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full transition-all hover:bg-emerald-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/courses/${course._id}`}
                      className="block w-full text-center bg-linear-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 shadow-md hover:shadow-lg transition-all transform hover:scale-105 font-semibold"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 animate-fadeIn">
                <button
                  onClick={() => dispatch(setPage(pagination.page - 1))}
                  disabled={pagination.page === 1}
                  className="px-6 py-3 bg-white border-2 border-emerald-200 text-emerald-700 font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-md hover:shadow-lg"
                >
                  ← Previous
                </button>
                <span className="text-gray-700 font-semibold px-4 py-2 bg-emerald-100 rounded-xl">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => dispatch(setPage(pagination.page + 1))}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-6 py-3 bg-white border-2 border-emerald-200 text-emerald-700 font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-md hover:shadow-lg"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
