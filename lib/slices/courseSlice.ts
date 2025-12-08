import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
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
  createdAt: string;
  batches?: Batch[];
}

interface EnrolledCourse extends Course {
  enrollmentId?: string;
  progress?: number;
  completedLessons?: number[];
}

interface Batch {
  _id: string;
  courseId: string;
  startDate: string;
  endDate: string;
  name: string;
}

interface CourseState {
  courses: Course[];
  currentCourse: Course | null;
  enrolledCourses: EnrolledCourse[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    search: string;
    category: string;
    sortBy: string;
    minPrice: number;
    maxPrice: number;
  };
}

const initialState: CourseState = {
  courses: [],
  currentCourse: null,
  enrolledCourses: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  },
  filters: {
    search: '',
    category: '',
    sortBy: 'newest',
    minPrice: 0,
    maxPrice: 10000,
  },
};

// Fetch courses with pagination, search, filter, sort
export const fetchCourses = createAsyncThunk(
  'courses/fetchCourses',
  async (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    sortBy?: string;
    minPrice?: number;
    maxPrice?: number;
  }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/courses`, { params });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data?.message || 'Failed to fetch courses');
      }
      return rejectWithValue('Failed to fetch courses');
    }
  }
);

// Fetch single course
export const fetchCourseById = createAsyncThunk(
  'courses/fetchCourseById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/courses/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data?.message || 'Failed to fetch course');
      }
      return rejectWithValue('Failed to fetch course');
    }
  }
);

// Enroll in course
export const enrollInCourse = createAsyncThunk(
  'courses/enrollInCourse',
  async (data: { courseId: string; batchId?: string }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/enrollments`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data?.message || 'Failed to enroll');
      }
      return rejectWithValue('Failed to enroll');
    }
  }
);

// Fetch enrolled courses
export const fetchEnrolledCourses = createAsyncThunk(
  'courses/fetchEnrolledCourses',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/enrollments/my-courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data?.message || 'Failed to fetch enrolled courses');
      }
      return rejectWithValue('Failed to fetch enrolled courses');
    }
  }
);

// Mark lesson as completed
export const markLessonCompleted = createAsyncThunk(
  'courses/markLessonCompleted',
  async (data: { enrollmentId: string; lessonIndex: number }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/enrollments/mark-completed`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(error.response?.data?.message || 'Failed to mark lesson as completed');
      }
      return rejectWithValue('Failed to mark lesson as completed');
    }
  }
);

const courseSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<CourseState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    clearCurrentCourse: (state) => {
      state.currentCourse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Courses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch Course By ID
      .addCase(fetchCourseById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourseById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCourse = action.payload;
      })
      .addCase(fetchCourseById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Enroll in Course
      .addCase(enrollInCourse.fulfilled, () => {
        // Refresh enrolled courses
      })
      // Fetch Enrolled Courses
      .addCase(fetchEnrolledCourses.fulfilled, (state, action) => {
        state.enrolledCourses = action.payload;
      })
      // Mark Lesson Completed
      .addCase(markLessonCompleted.fulfilled, (state, action) => {
        const enrollment = action.payload;
        const enrolledCourse = state.enrolledCourses.find(
          (ec) => ec.enrollmentId === enrollment._id || ec._id === enrollment.course?._id
        );
        if (enrolledCourse) {
          enrolledCourse.progress = enrollment.progress;
          enrolledCourse.completedLessons = enrollment.completedLessons;
        }
      });
  },
});

export const { setFilters, setPage, clearCurrentCourse } = courseSlice.actions;
export default courseSlice.reducer;

