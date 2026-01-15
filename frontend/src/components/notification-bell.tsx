'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/lib/auth';
import { notificationsApi, Notification } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function NotificationBell() {
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);

  const { data: unreadData } = useQuery({
    queryKey: ['unread-count'],
    queryFn: () => notificationsApi.getUnreadCount(token!),
    enabled: !!token,
    refetchInterval: 60000,
  });

  useEffect(() => {
    if (!token || !isAuthenticated) return;

    const newSocket = io(
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
      {
        auth: { token },
      }
    );

    newSocket.on('connect', () => {
      console.log('Connected for notifications');
    });

    newSocket.on('notification', (notification: Notification) => {
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });

      toast({
        title: notification.title,
        description: notification.message,
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token, isAuthenticated, queryClient]);

  const unreadCount = unreadData?.unreadCount || 0;

  return (
    <Link href="/notifications">
      <Button
        variant="ghost"
        size="sm"
        className="rounded-xl gap-2 hover:bg-primary/10 relative"
      >
        <Bell className="w-4 h-4" />
        <span className="hidden sm:inline">Уведомления</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-full h-5 min-w-5 flex items-center justify-center px-1">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Button>
    </Link>
  );
}
