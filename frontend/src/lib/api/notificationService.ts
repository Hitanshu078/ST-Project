import { apiClient } from '@/lib/api-client'

export interface NotificationResponseDTO {
  id: string
  userId: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export const notificationService = {
  getNotifications: async (userId: string): Promise<NotificationResponseDTO[]> => {
    // Relative URL works because of Vite proxy configuration
    return apiClient<NotificationResponseDTO[]>(`/notifications/user/${userId}`)
  },

  markAsRead: async (notificationId: string): Promise<void> => {
    return apiClient<void>(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    })
  },
}
