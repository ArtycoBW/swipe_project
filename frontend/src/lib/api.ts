const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface RequestConfig extends RequestInit {
  token?: string;
  _retry?: boolean;
}

// Функции для работы с auth store из localStorage
const getAuthFromStorage = () => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem('auth-storage');
    if (data) {
      const parsed = JSON.parse(data);
      return parsed.state;
    }
  } catch {
    return null;
  }
  return null;
};

const updateAuthInStorage = (accessToken: string, refreshToken: string, user: any) => {
  if (typeof window === 'undefined') return;
  try {
    const data = localStorage.getItem('auth-storage');
    if (data) {
      const parsed = JSON.parse(data);
      parsed.state = {
        ...parsed.state,
        accessToken,
        refreshToken,
        user,
        isAuthenticated: true,
      };
      localStorage.setItem('auth-storage', JSON.stringify(parsed));
      // Dispatch storage event for zustand to pick up changes
      window.dispatchEvent(new Event('storage'));
    }
  } catch {
    // ignore
  }
};

const clearAuthInStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('auth-storage');
    window.dispatchEvent(new Event('storage'));
  } catch {
    // ignore
  }
};

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async refreshToken(): Promise<string | null> {
    const auth = getAuthFromStorage();
    if (!auth?.refreshToken) return null;

    try {
      const response = await fetch(`${this.baseUrl}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: auth.refreshToken }),
      });

      if (!response.ok) {
        clearAuthInStorage();
        return null;
      }

      const data = await response.json();
      updateAuthInStorage(data.accessToken, data.refreshToken, data.user);
      return data.accessToken;
    } catch {
      clearAuthInStorage();
      return null;
    }
  }

  private async request<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
    const { token, _retry, ...init } = config;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...init.headers,
    };

    const response = await fetch(`${this.baseUrl}/api${endpoint}`, {
      ...init,
      headers,
    });

    // Handle 401 - try to refresh token
    if (response.status === 401 && token && !_retry) {
      if (!isRefreshing) {
        isRefreshing = true;
        const newToken = await this.refreshToken();
        isRefreshing = false;

        if (newToken) {
          onTokenRefreshed(newToken);
          // Retry original request with new token
          return this.request<T>(endpoint, { ...config, token: newToken, _retry: true });
        } else {
          // Refresh failed, clear auth
          clearAuthInStorage();
          throw new Error('Сессия истекла. Войдите снова.');
        }
      } else {
        // Wait for token refresh
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken: string) => {
            this.request<T>(endpoint, { ...config, token: newToken, _retry: true })
              .then(resolve)
              .catch(reject);
          });
        });
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Ошибка запроса' }));
      throw new Error(error.message || 'Ошибка запроса');
    }

    return response.json();
  }

  get<T>(endpoint: string, token?: string) {
    return this.request<T>(endpoint, { method: 'GET', token });
  }

  post<T>(endpoint: string, data?: unknown, token?: string) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      token,
    });
  }

  put<T>(endpoint: string, data?: unknown, token?: string) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      token,
    });
  }

  delete<T>(endpoint: string, token?: string) {
    return this.request<T>(endpoint, { method: 'DELETE', token });
  }
}

export const api = new ApiClient(API_URL);

interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  isEmailVerified: boolean;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

interface VerifyResponse {
  message: string;
  verified: boolean;
  email: string;
}

export const authApi = {
  registerRequestCode: (email: string) =>
    api.post<{ message: string }>('/auth/register/request-code', { email }),

  registerVerifyCode: (email: string, code: string) =>
    api.post<VerifyResponse>('/auth/register/verify-code', { email, code }),

  registerComplete: (data: { email: string; password: string; name: string; role?: string }) =>
    api.post<AuthResponse>('/auth/register/complete', data),

  loginRequestCode: (email: string) =>
    api.post<{ message: string }>('/auth/login/request-code', { email }),

  loginVerifyCode: (email: string, code: string) =>
    api.post<VerifyResponse>('/auth/login/verify-code', { email, code }),

  loginWithPassword: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login/password', { email, password }),

  refresh: (refreshToken: string) =>
    api.post<AuthResponse>('/auth/refresh', { refreshToken }),

  logout: (token: string) =>
    api.post<{ message: string }>('/auth/logout', undefined, token),
};

export interface SearchedUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: string;
  hoursPerWeek: number;
  github?: string;
  linkedin?: string;
  telegram?: string;
  skills: {
    id: string;
    level: number;
    skill: {
      id: string;
      name: string;
      category: string;
    };
  }[];
  averageRating: number;
  ratingsCount: number;
}

export interface SearchUsersResponse {
  data: SearchedUser[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SearchUsersParams {
  query?: string;
  role?: string;
  skills?: string[];
  page?: number;
  limit?: number;
}

export const usersApi = {
  getMe: (token: string) => api.get<any>('/users/me', token),
  updateMe: (token: string, data: any) => api.put<any>('/users/me', data, token),
  updateSkills: (token: string, skills: { skillId: string; level: number }[]) =>
    api.put<any>('/users/me/skills', { skills }, token),
  getSkills: () => api.get<any[]>('/users/skills'),
  getUser: (id: string) => api.get<any>(`/users/${id}`),
  search: (params: SearchUsersParams = {}) => {
    const searchParams = new URLSearchParams();
    if (params.query) searchParams.set('query', params.query);
    if (params.role) searchParams.set('role', params.role);
    if (params.skills?.length) searchParams.set('skills', params.skills.join(','));
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());
    const queryString = searchParams.toString();
    return api.get<SearchUsersResponse>(`/users/search${queryString ? `?${queryString}` : ''}`);
  },
};

export const projectsApi = {
  getAll: (params?: { status?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.status && params.status !== 'undefined') {
      searchParams.set('status', params.status);
    }
    if (params?.search && params.search !== 'undefined') {
      searchParams.set('search', params.search);
    }
    const query = searchParams.toString();
    return api.get<any[]>(`/projects${query ? `?${query}` : ''}`);
  },
  getById: (id: string) => api.get<any>(`/projects/${id}`),
  getMy: (token: string) => api.get<any[]>('/projects/my', token),
  create: (token: string, data: any) => api.post<any>('/projects', data, token),
  update: (token: string, id: string, data: any) =>
    api.put<any>(`/projects/${id}`, data, token),
  delete: (token: string, id: string) =>
    api.delete<any>(`/projects/${id}`, token),
};

export const swipeApi = {
  getProjects: (token: string, limit?: number) =>
    api.get<any[]>(`/swipe/projects${limit ? `?limit=${limit}` : ''}`, token),
  getCandidates: (token: string, projectId: string, limit?: number) =>
    api.get<any[]>(
      `/swipe/candidates/${projectId}${limit ? `?limit=${limit}` : ''}`,
      token
    ),
  swipeProject: (token: string, projectId: string, type: string) =>
    api.post<any>('/swipe/project', { projectId, type }, token),
  swipeCandidate: (
    token: string,
    projectId: string,
    candidateId: string,
    type: string
  ) =>
    api.post<any>('/swipe/candidate', { projectId, candidateId, type }, token),
  getMatches: (token: string) => api.get<any[]>('/swipe/matches', token),
};

export const teamsApi = {
  getMy: (token: string) => api.get<any[]>('/teams/my', token),
  getInvites: (token: string) => api.get<any[]>('/teams/invites', token),
  getByProject: (token: string, projectId: string) =>
    api.get<any>(`/teams/project/${projectId}`, token),
  addMember: (token: string, projectId: string, userId: string, role: string) =>
    api.post<any>(`/teams/project/${projectId}/members`, { userId, role }, token),
  respondToInvite: (token: string, inviteId: string, accept: boolean) =>
    api.post<any>(`/teams/${inviteId}/respond`, { accept }, token),
  removeMember: (token: string, projectId: string, memberId: string) =>
    api.delete<any>(`/teams/project/${projectId}/members/${memberId}`, token),
};

export const chatApi = {
  getRooms: (token: string) => api.get<any[]>('/chat/rooms', token),
  getMessages: (token: string, roomId: string, limit?: number, offset?: number) =>
    api.get<any[]>(
      `/chat/rooms/${roomId}/messages?limit=${limit || 50}&offset=${offset || 0}`,
      token
    ),
  createDirectChat: (token: string, userId: string) =>
    api.post<any>('/chat/rooms/direct', { userId }, token),
  getUnread: (token: string) => api.get<{ unreadCount: number }>('/chat/unread', token),
};

export const kanbanApi = {
  getTasks: (token: string, teamId: string) =>
    api.get<any[]>(`/kanban/team/${teamId}`, token),
  createTask: (token: string, teamId: string, data: any) =>
    api.post<any>(`/kanban/team/${teamId}`, data, token),
  updateTask: (token: string, taskId: string, data: any) =>
    api.put<any>(`/kanban/task/${taskId}`, data, token),
  deleteTask: (token: string, taskId: string) =>
    api.delete<any>(`/kanban/task/${taskId}`, token),
  reorderTasks: (token: string, teamId: string, tasks: any[]) =>
    api.put<any>(`/kanban/team/${teamId}/reorder`, { tasks }, token),
};

export const aiApi = {
  analyzeTeam: (token: string, teamId: string) =>
    api.get<any>(`/ai/team/${teamId}/analyze`, token),
  predictSuccess: (token: string, projectId: string) =>
    api.get<any>(`/ai/project/${projectId}/predict`, token),
  suggestMembers: (token: string, projectId: string) =>
    api.get<any>(`/ai/project/${projectId}/suggest`, token),
};

export const eventsApi = {
  getAll: (token: string, params?: { type?: string; status?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    return api.get<any[]>(`/events${query ? `?${query}` : ''}`, token);
  },
  getById: (token: string, id: string) => api.get<any>(`/events/${id}`, token),
  create: (token: string, data: any) => api.post<any>('/events', data, token),
  update: (token: string, id: string, data: any) =>
    api.put<any>(`/events/${id}`, data, token),
  delete: (token: string, id: string) =>
    api.delete<any>(`/events/${id}`, token),
  join: (token: string, eventId: string) =>
    api.post<any>(`/events/${eventId}/join`, undefined, token),
  leave: (token: string, eventId: string) =>
    api.post<any>(`/events/${eventId}/leave`, undefined, token),
};

export interface Notification {
  id: string;
  type: 'MATCH' | 'SWIPE' | 'TEAM_INVITE' | 'TEAM_RESPONSE' | 'NEW_MESSAGE' | 'RATING_RECEIVED' | 'TASK_ASSIGNED';
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  data: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const notificationsApi = {
  getAll: (token: string, page = 1, limit = 20) =>
    api.get<NotificationsResponse>(`/notifications?page=${page}&limit=${limit}`, token),

  getUnreadCount: (token: string) =>
    api.get<{ unreadCount: number }>('/notifications/unread-count', token),

  markAsRead: (token: string, id: string) =>
    api.post<Notification>(`/notifications/${id}/read`, undefined, token),

  markAllAsRead: (token: string) =>
    api.post<{ message: string }>('/notifications/read-all', undefined, token),

  delete: (token: string, id: string) =>
    api.delete<{ message: string }>(`/notifications/${id}`, token),

  deleteAll: (token: string) =>
    api.delete<{ message: string }>('/notifications', token),
};

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  image?: string;
  role: string;
  completedAt: string;
  tags: string[];
  highlights: string[];
  teamSize?: number;
  links?: {
    github?: string;
    demo?: string;
    other?: string;
  };
}

export interface CreatePortfolioProjectData {
  title: string;
  description: string;
  image?: string;
  role: string;
  completedAt: string;
  githubUrl?: string;
  demoUrl?: string;
  otherUrl?: string;
  tags?: string[];
  highlights?: string[];
  teamSize?: number;
}

export interface PortfolioResponse {
  projects: PortfolioProject[];
  total: number;
}

export const portfolioApi = {
  getUserPortfolio: (userId: string, limit?: number) =>
    api.get<PortfolioResponse>(`/portfolio/${userId}${limit ? `?limit=${limit}` : ''}`),

  getProjectById: (projectId: string) =>
    api.get<PortfolioProject>(`/portfolio/project/${projectId}`),

  create: (token: string, data: CreatePortfolioProjectData) =>
    api.post<PortfolioProject>('/portfolio', data, token),

  update: (token: string, projectId: string, data: Partial<CreatePortfolioProjectData>) =>
    api.put<PortfolioProject>(`/portfolio/${projectId}`, data, token),

  delete: (token: string, projectId: string) =>
    api.delete<{ message: string }>(`/portfolio/${projectId}`, token),
};
