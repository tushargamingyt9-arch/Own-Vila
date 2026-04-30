import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../constants/theme';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
      await SecureStore.deleteItemAsync('user');
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Users
export const userAPI = {
  getProfile: (username) => api.get(`/users/profile/${username}`),
  updateProfile: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'avatar' && data[key]) {
        formData.append('avatar', {
          uri: data[key],
          type: 'image/jpeg',
          name: 'avatar.jpg',
        });
      } else {
        formData.append(key, data[key]);
      }
    });
    return api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  followUser: (id) => api.post(`/users/follow/${id}`),
  searchUsers: (query) => api.get(`/users/search?q=${query}`),
  getSuggestedUsers: () => api.get('/users/suggested'),
  getFollowers: (id) => api.get(`/users/${id}/followers`),
  getFollowing: (id) => api.get(`/users/${id}/following`),
};

// Posts
export const postAPI = {
  createPost: (data) => {
    const formData = new FormData();
    if (data.caption) formData.append('caption', data.caption);
    if (data.location) formData.append('location', data.location);
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    data.images.forEach((image, index) => {
      formData.append('images', {
        uri: image.uri,
        type: 'image/jpeg',
        name: `photo_${index}.jpg`,
      });
    });
    return api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getFeed: (page = 1) => api.get(`/posts/feed?page=${page}`),
  getExplorePosts: (page = 1) => api.get(`/posts/explore?page=${page}`),
  getPost: (id) => api.get(`/posts/${id}`),
  likePost: (id) => api.post(`/posts/${id}/like`),
  savePost: (id) => api.post(`/posts/${id}/save`),
  deletePost: (id) => api.delete(`/posts/${id}`),
  getSavedPosts: () => api.get('/posts/saved'),
};

// Comments
export const commentAPI = {
  addComment: (postId, data) => api.post(`/comments/${postId}`, data),
  getComments: (postId, page = 1) => api.get(`/comments/${postId}?page=${page}`),
  deleteComment: (id) => api.delete(`/comments/${id}`),
  likeComment: (id) => api.post(`/comments/${id}/like`),
};

// Stories
export const storyAPI = {
  createStory: (data) => {
    const formData = new FormData();
    formData.append('media', {
      uri: data.media,
      type: 'image/jpeg',
      name: 'story.jpg',
    });
    if (data.caption) formData.append('caption', data.caption);
    return api.post('/stories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getFeedStories: () => api.get('/stories/feed'),
  viewStory: (id) => api.post(`/stories/${id}/view`),
  deleteStory: (id) => api.delete(`/stories/${id}`),
  getUserStories: (userId) => api.get(`/stories/user/${userId}`),
};

// Messages
export const messageAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getOrCreateConversation: (userId) => api.get(`/messages/conversations/${userId}`),
  getMessages: (conversationId, page = 1) =>
    api.get(`/messages/${conversationId}?page=${page}`),
  sendMessage: (conversationId, data) => {
    const formData = new FormData();
    if (data.text) formData.append('text', data.text);
    if (data.image) {
      formData.append('image', {
        uri: data.image,
        type: 'image/jpeg',
        name: 'message.jpg',
      });
    }
    return api.post(`/messages/${conversationId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Notifications
export const notificationAPI = {
  getNotifications: (page = 1) => api.get(`/notifications?page=${page}`),
  markAllAsRead: () => api.put('/notifications/read'),
  markOneAsRead: (id) => api.put(`/notifications/${id}/read`),
};

export default api;
