import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'info' | 'warning' | 'success' | 'promo';

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isActive: boolean;
  startDate: string;
  endDate: string;
  showOnPages: string[];
  dismissible: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NotificationStore {
  notifications: AdminNotification[];
  addNotification: (notification: Omit<AdminNotification, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNotification: (id: string, updates: Partial<AdminNotification>) => void;
  removeNotification: (id: string) => void;
  toggleActive: (id: string) => void;
  getActiveNotifications: () => AdminNotification[];
}

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: [],
      
      addNotification: (notification) => {
        const now = new Date().toISOString();
        const newNotification: AdminNotification = {
          ...notification,
          id: `notif-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          notifications: [...state.notifications, newNotification],
        }));
      },
      
      updateNotification: (id, updates) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        }));
      },
      
      removeNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },
      
      toggleActive: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isActive: !n.isActive, updatedAt: new Date().toISOString() } : n
          ),
        }));
      },
      
      getActiveNotifications: () => {
        const now = new Date();
        return get().notifications.filter((n) => {
          if (!n.isActive) return false;
          const start = new Date(n.startDate);
          const end = new Date(n.endDate);
          return now >= start && now <= end;
        });
      },
    }),
    {
      name: 'admin-notifications',
    }
  )
);
