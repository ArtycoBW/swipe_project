'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/lib/auth';
import { toast } from './use-toast';

export function useNotifications() {
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!token || !isAuthenticated) return;

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001', {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('Connected to notifications');
    });

    newSocket.on('notification', (notification: any) => {
      console.log('New notification:', notification);
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });

      toast({
        title: notification.title,
        description: notification.message,
      });
    });

    newSocket.on('unreadCountUpdate', (data: { unreadCount: number }) => {
      console.log('Unread count update:', data.unreadCount);
      setUnreadCount(data.unreadCount);
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token, isAuthenticated, queryClient]);

  return { socket, unreadCount };
}
