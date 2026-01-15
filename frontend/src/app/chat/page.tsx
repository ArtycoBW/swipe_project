'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/lib/auth';
import { chatApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Navbar } from '@/components/layout/Navbar';
import {
  ArrowLeft,
  Send,
  MessageCircle,
  Users,
  Loader2,
  Search,
  MoreVertical,
} from 'lucide-react';

interface Message {
  id: string;
  content: string;
  senderId: string;
  sender: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  createdAt: string;
}

interface ChatRoom {
  id: string;
  name?: string;
  isTeamChat: boolean;
  team?: {
    id: string;
    project: {
      id: string;
      title: string;
    };
  };
  members: Array<{
    user: {
      id: string;
      name: string;
      email: string;
      avatar?: string;
    };
  }>;
  messages?: Message[];
  unreadCount?: number;
}

export default function ChatPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token, user } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (!token) return;

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001', {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat');
    });

    newSocket.on('newMessage', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [token]);

  const { data: rooms, isLoading: roomsLoading } = useQuery({
    queryKey: ['chat-rooms'],
    queryFn: () => chatApi.getRooms(token!),
    enabled: !!token,
  });

  useEffect(() => {
    if (!selectedRoom || !token) return;

    const fetchMessages = async () => {
      try {
        const data = await chatApi.getMessages(token, selectedRoom.id);
        setMessages(data);
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    fetchMessages();

    socket?.emit('joinChat', selectedRoom.id);

    return () => {
    };
  }, [selectedRoom, token, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRoom || !socket) return;

    socket.emit('sendMessage', {
      chatRoomId: selectedRoom.id,
      content: newMessage,
    });

    setNewMessage('');
    inputRef.current?.focus();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoomName = (room: ChatRoom) => {
    if (room.isTeamChat && room.team) {
      return room.team.project.title;
    }
    if (room.name) return room.name;
    const otherParticipant = room.members.find(
      (m) => m.user.id !== user?.id
    );
    return otherParticipant?.user.name || otherParticipant?.user.email || 'Чат';
  };

  const getRoomAvatar = (room: ChatRoom) => {
    if (room.isTeamChat) {
      return { avatar: undefined, name: room.team?.project.title || 'Команда' };
    }
    const otherParticipant = room.members.find(
      (m) => m.user.id !== user?.id
    );
    return {
      avatar: otherParticipant?.user.avatar,
      name: otherParticipant?.user.name || otherParticipant?.user.email || 'U',
    };
  };

  const filteredRooms = rooms?.filter((room: ChatRoom) =>
    getRoomName(room).toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-secondary/30 to-background">
      <Navbar showBackButton backHref="/dashboard" backLabel="Назад" />

      <div className="flex-1 flex overflow-hidden">
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`w-full sm:w-80 border-r border-white/20 glass flex flex-col ${
            selectedRoom ? 'hidden sm:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-white/10">
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-3">
              <MessageCircle className="w-5 h-5 text-primary" />
              Сообщения
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Поиск..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 rounded-xl bg-white/50 border-white/20"
              />
            </div>
          </div>

          <ScrollArea className="flex-1">
            {roomsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : filteredRooms?.length === 0 ? (
              <div className="text-center py-10 px-4">
                <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">Нет сообщений</p>
                <p className="text-sm text-muted-foreground/70">
                  Начните общение после матча
                </p>
              </div>
            ) : (
              <div className="p-2">
                {filteredRooms?.map((room: ChatRoom) => {
                  const avatarData = getRoomAvatar(room);
                  return (
                    <motion.button
                      key={room.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedRoom(room)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                        selectedRoom?.id === room.id
                          ? 'bg-primary/10'
                          : 'hover:bg-white/50'
                      }`}
                    >
                      <Avatar>
                        <AvatarImage src={avatarData.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-sm">
                          {getInitials(avatarData.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium truncate">
                            {getRoomName(room)}
                          </span>
                          {room.unreadCount && room.unreadCount > 0 && (
                            <Badge className="bg-primary text-white text-xs h-5 min-w-5 flex items-center justify-center">
                              {room.unreadCount}
                            </Badge>
                          )}
                        </div>
                        {room.messages && room.messages.length > 0 && (
                          <p className="text-sm text-muted-foreground truncate">
                            {room.messages[0].content}
                          </p>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </motion.aside>

        <div
          className={`flex-1 flex flex-col ${
            !selectedRoom ? 'hidden sm:flex' : 'flex'
          }`}
        >
          {selectedRoom ? (
            <>
              <div className="shrink-0 p-4 border-b border-white/10 glass flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden rounded-xl"
                  onClick={() => setSelectedRoom(null)}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <Avatar>
                  <AvatarImage src={getRoomAvatar(selectedRoom).avatar} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                    {getInitials(getRoomAvatar(selectedRoom).name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold">{getRoomName(selectedRoom)}</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedRoom.isTeamChat ? 'Чат команды' : 'Личный чат'}
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="rounded-xl">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {messages.map((message, index) => {
                      const isOwn = message.senderId === user?.id;
                      return (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`flex gap-2 max-w-[80%] ${
                              isOwn ? 'flex-row-reverse' : ''
                            }`}
                          >
                            {!isOwn && (
                              <Avatar className="w-8 h-8 shrink-0">
                                <AvatarImage src={message.sender.avatar} />
                                <AvatarFallback className="text-xs bg-gradient-to-br from-primary to-accent text-white">
                                  {getInitials(message.sender.name || message.sender.email)}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2 ${
                                isOwn
                                  ? 'bg-gradient-to-r from-primary to-accent text-white rounded-br-md'
                                  : 'glass-card rounded-bl-md'
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  isOwn ? 'text-white/70' : 'text-muted-foreground'
                                }`}
                              >
                                {new Date(message.createdAt).toLocaleTimeString('ru-RU', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <form
                onSubmit={handleSendMessage}
                className="shrink-0 p-4 border-t border-white/10 glass"
              >
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Написать сообщение..."
                    className="flex-1 h-11 rounded-xl bg-white/50 border-white/20"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-11 w-11 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90"
                    disabled={!newMessage.trim()}
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Выберите чат</h3>
                <p className="text-muted-foreground">
                  Выберите чат из списка слева, чтобы начать общение
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
