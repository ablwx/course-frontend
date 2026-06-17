import request from '@/utils/request'

// ── 认证 ──
export const login = data => request.post('/auth/login', data)
export const register = data => request.post('/auth/register', data)

// ── 课程 ──
export const getCourses = params => request.get('/courses', { params })
export const getCourseDetail = id => request.get(`/courses/${id}`)
export const addCourse = data => request.post('/courses', data)
export const updateCourse = (id, data) => request.put(`/courses/${id}`, data)
export const deleteCourse = id => request.delete(`/courses/${id}`)

// ── 分类 ──
export const getCategories = () => request.get('/categories')

// ── 开课计划 ──
export const addSession = data => request.post('/sessions', data)
export const updateSession = (id, data) => request.put(`/sessions/${id}`, data)
export const deleteSession = id => request.delete(`/sessions/${id}`)

// ── 选课 ──
export const enroll = data => request.post('/enrollments', data)
export const drop = sessionId => request.delete(`/enrollments/${sessionId}`)

// ── 用户 ──
export const getMe = () => request.get('/users/me')
export const getUsers = params => request.get('/users', { params })
export const updateUserStatus = (id, status) => request.put(`/users/${id}/status`, null, { params: { status } })

// ── 统计 ──
export const getOverview = () => request.get('/statistics/overview')
export const getLogs = (limit = 20) => request.get('/statistics/logs', { params: { limit } })

// ── 导出 ──
export const exportEnrollments = (sessionId) => {
  const url = sessionId
    ? `/api/export/enrollments?sessionId=${sessionId}`
    : '/api/export/enrollments'
  window.open(url, '_blank')
}

// ── 章节课时 ──
export const getChapters = courseId => request.get(`/chapters/course/${courseId}`)
export const getLessons = chapterId => request.get(`/lessons/chapter/${chapterId}`)
