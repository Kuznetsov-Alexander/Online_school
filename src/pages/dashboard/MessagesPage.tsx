import { useEffect, useState } from 'react';
import { MessageCircle, Send, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from "sonner";

interface Message {
  id: string;
  content: string;
  created_at: string;
  read_at: string | null;
  sender_id: string;
  recipient_id: string;
  sender?: { first_name: string; last_name: string; avatar_url: string | null };
  recipient?: { first_name: string; last_name: string; avatar_url: string | null };
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  lastMessage?: string;
  unreadCount?: number;
}

const MessagesPage = () => {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;
      setLoading(true);
      
      try {
        // Fetch all messages for the user
        const { data: messagesData } = await supabase
          .from('messages')
          .select(`
            id, content, created_at, read_at, sender_id, recipient_id
          `)
          .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
          .order('created_at', { ascending: false });

        if (messagesData) {
          setMessages(messagesData);

          // Build contacts from messages
          const contactIds = new Set<string>();
          messagesData.forEach(m => {
            if (m.sender_id !== profile.id) contactIds.add(m.sender_id);
            if (m.recipient_id !== profile.id) contactIds.add(m.recipient_id);
          });

          if (contactIds.size > 0) {
            const { data: profilesData } = await supabase
              .from('profiles')
              .select('id, first_name, last_name, avatar_url')
              .in('id', Array.from(contactIds));

            if (profilesData) {
              const contactsList = profilesData.map(p => {
                const userMessages = messagesData.filter(
                  m => m.sender_id === p.id || m.recipient_id === p.id
                );
                const lastMsg = userMessages[0];
                const unread = userMessages.filter(
                  m => m.sender_id === p.id && !m.read_at
                ).length;

                return {
                  ...p,
                  lastMessage: lastMsg?.content,
                  unreadCount: unread
                };
              });
              setContacts(contactsList);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Subscribe to new messages
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `recipient_id=eq.${profile?.id}`
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages(prev => [newMsg, ...prev]);
          toast.info("Новое сообщение!");
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  const conversationMessages = selectedContact
    ? messages.filter(
        m => m.sender_id === selectedContact.id || m.recipient_id === selectedContact.id
      ).reverse()
    : [];

  const handleSendMessage = async () => {
    if (!profile || !selectedContact || !newMessage.trim()) return;
    setSending(true);

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: profile.id,
          recipient_id: selectedContact.id,
          content: newMessage.trim()
        });

      if (error) throw error;

      setNewMessage('');
      
      // Refresh messages
      const { data } = await supabase
        .from('messages')
        .select('id, content, created_at, read_at, sender_id, recipient_id')
        .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });

      if (data) setMessages(data);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error("Ошибка отправки сообщения");
    } finally {
      setSending(false);
    }
  };

  const markAsRead = async (messageId: string) => {
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('id', messageId);
  };

  const filteredContacts = contacts.filter(c => 
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-180px)] flex gap-6">
        {/* Contacts Sidebar */}
        <div className="w-80 bg-card rounded-2xl border border-border/50 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h2 className="font-semibold text-foreground mb-3">Сообщения</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Поиск..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  {contacts.length === 0 ? 'Нет сообщений' : 'Контакт не найден'}
                </p>
              </div>
            ) : (
              <div className="p-2">
                {filteredContacts.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => {
                      setSelectedContact(contact);
                      // Mark unread messages as read
                      messages
                        .filter(m => m.sender_id === contact.id && !m.read_at)
                        .forEach(m => markAsRead(m.id));
                    }}
                    className={`w-full p-3 rounded-xl flex items-center gap-3 transition-colors ${
                      selectedContact?.id === contact.id
                        ? 'bg-primary/10'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {contact.avatar_url ? (
                        <img src={contact.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground truncate">
                          {contact.first_name} {contact.last_name}
                        </span>
                        {contact.unreadCount && contact.unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                            {contact.unreadCount}
                          </span>
                        )}
                      </div>
                      {contact.lastMessage && (
                        <p className="text-sm text-muted-foreground truncate">
                          {contact.lastMessage}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-card rounded-2xl border border-border/50 flex flex-col overflow-hidden">
          {selectedContact ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-border/50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  {selectedContact.avatar_url ? (
                    <img src={selectedContact.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {selectedContact.first_name} {selectedContact.last_name}
                  </h3>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {conversationMessages.map((message) => {
                  const isOwn = message.sender_id === profile?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                          isOwn
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted text-foreground rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className={`text-xs mt-1 ${isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {new Date(message.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border/50">
                <div className="flex gap-3">
                  <Textarea
                    placeholder="Введите сообщение..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="min-h-[44px] max-h-32 resize-none"
                    rows={1}
                  />
                  <Button 
                    variant="hero" 
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Выберите чат</h3>
                <p className="text-muted-foreground text-sm">
                  Выберите контакт слева для начала общения
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MessagesPage;
