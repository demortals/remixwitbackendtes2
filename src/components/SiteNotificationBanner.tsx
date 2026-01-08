import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Info, CheckCircle, Tag } from 'lucide-react';
import { useNotificationStore, type NotificationType } from '@/store/notificationStore';
import { Button } from '@/components/ui/button';

const getIcon = (type: NotificationType) => {
  switch (type) {
    case 'warning':
      return <AlertTriangle className="h-4 w-4 shrink-0" />;
    case 'success':
      return <CheckCircle className="h-4 w-4 shrink-0" />;
    case 'promo':
      return <Tag className="h-4 w-4 shrink-0" />;
    default:
      return <Info className="h-4 w-4 shrink-0" />;
  }
};

const getStyles = (type: NotificationType) => {
  switch (type) {
    case 'warning':
      return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-400';
    case 'success':
      return 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400';
    case 'promo':
      return 'bg-primary/10 border-primary/30 text-primary';
    default:
      return 'bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400';
  }
};

const DISMISSED_KEY = 'dismissed_notifications';

export const SiteNotificationBanner = () => {
  const { getActiveNotifications } = useNotificationStore();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const activeNotifications = getActiveNotifications();

  useEffect(() => {
    const stored = localStorage.getItem(DISMISSED_KEY);
    if (stored) {
      try {
        setDismissedIds(JSON.parse(stored));
      } catch {
        setDismissedIds([]);
      }
    }
  }, []);

  const handleDismiss = (id: string) => {
    const newDismissed = [...dismissedIds, id];
    setDismissedIds(newDismissed);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(newDismissed));
  };

  const visibleNotifications = activeNotifications.filter(
    (n) => !dismissedIds.includes(n.id)
  );

  if (visibleNotifications.length === 0) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {visibleNotifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`border rounded-lg px-4 py-3 ${getStyles(notification.type)}`}
          >
            <div className="flex items-start gap-3">
              {getIcon(notification.type)}
              <div className="flex-1 min-w-0">
                {notification.title && (
                  <p className="font-medium text-sm">{notification.title}</p>
                )}
                <p className="text-sm opacity-90">{notification.message}</p>
              </div>
              {notification.dismissible && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 -mr-1 -mt-1 hover:bg-black/10"
                  onClick={() => handleDismiss(notification.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
