import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // 🔥 FIX DIRECT
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  withCredentials: true,
})
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (!window.location.pathname.includes('/login')) window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
  me:       ()     => api.get('/auth/me'),
}

export const artisanAPI = {
  list: (params = {}) => api.get('/artisans', { params }),
  get:  (id)          => api.get(`/artisans/${id}`),
}

export const messageAPI = {
  conversations: ()       => api.get('/conversations'),
  getMessages:   (userId) => api.get(`/conversations/${userId}`),
  send:          (data)   => api.post('/messages', data),
  markRead:      (id)     => api.put(`/messages/${id}/read`),
}

export const notifAPI = {
  list:        ()   => api.get('/notifications'),
  markRead:    (id) => api.put(`/notifications/${id}/read`),
  markAllRead: ()   => api.put('/notifications/read-all'),
}

export const profileAPI = {
  update:      (data)     => api.put('/profile', data),
  uploadPhoto: (formData) => api.post('/profile/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
}
