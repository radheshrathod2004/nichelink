import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Send, Search, Lock, Crown, MessageSquare, Plus, X } from 'lucide-react';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';

export default function MessagesPage() {
  const { user, canMessage, openUpgradeModal } = useAuth();
  const { socket, onlineUsers, refreshUnread, setUnreadCount } = useSocket();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingPeer, setTypingPeer] = useState(false);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');

  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      setConversations(data.conversations || []);
      setUnreadCount(data.totalUnread || 0);
    } catch {
      // Ignore
    }
  }, [setUnreadCount]);

  const openChatWithUser = useCallback(
    async (peerId) => {
      if (!canMessage) return;
      try {
        const { data } = await api.get(`/messages/conversation/${peerId}`);
        setActiveConvId(data.conversation._id);
        setActivePeer(data.peer);
        setMessages(data.messages || []);
        setTypingPeer(false);
        loadConversations();
        refreshUnread();
      } catch (err) {
        if (err.response?.data?.code === 'PRO_REQUIRED') {
          openUpgradeModal(err.response.data.message);
        } else {
          showToast(err.response?.data?.message || 'Could not open chat', 'error');
        }
      }
    },
    [canMessage, loadConversations, refreshUnread, openUpgradeModal, showToast]
  );

  useEffect(() => {
    if (!canMessage) return;
    loadConversations();
    const toId = searchParams.get('to');
    if (toId) {
      openChatWithUser(toId);
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canMessage]);

  // Real-time Socket.io listeners
  useEffect(() => {
    if (!socket || !canMessage) return;

    const handleNewMessage = ({ conversationId, message }) => {
      if (conversationId === activeConvId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
        if (message.sender?._id !== user._id) {
          api.put(`/messages/read/${conversationId}`).then(() => refreshUnread());
        }
      }
      loadConversations();
    };

    const handleTyping = ({ conversationId, userId }) => {
      if (conversationId === activeConvId && userId !== user._id) {
        setTypingPeer(true);
      }
    };

    const handleStopTyping = ({ conversationId, userId }) => {
      if (conversationId === activeConvId && userId !== user._id) {
        setTypingPeer(false);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [socket, activeConvId, user?._id, canMessage, loadConversations, refreshUnread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingPeer]);

  const loadMembers = async (query = '') => {
    const { data } = await api.get('/auth/members', { params: { search: query } });
    setMembers(data.members || []);
  };

  useEffect(() => {
    if (pickerOpen) loadMembers(memberSearch);
  }, [pickerOpen, memberSearch]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activePeer) return;
    const msgText = text.trim();
    setText('');

    if (socket?.connected) {
      socket.emit('stop_typing', { conversationId: activeConvId, recipientId: activePeer._id });
      socket.emit(
        'send_message',
        { recipientId: activePeer._id, text: msgText },
        (ack) => {
          if (ack?.error) {
            showToast(ack.error, 'error');
            setText(msgText);
          } else if (ack?.message) {
            setActiveConvId(ack.conversationId);
            setMessages((prev) =>
              prev.some((m) => m._id === ack.message._id) ? prev : [...prev, ack.message]
            );
            loadConversations();
          }
        }
      );
    } else {
      try {
        const { data } = await api.post('/messages', {
          recipientId: activePeer._id,
          text: msgText,
        });
        setActiveConvId(data.conversationId);
        setMessages((prev) => [...prev, data.message]);
        loadConversations();
      } catch (err) {
        showToast(err.response?.data?.message || 'Send failed', 'error');
        setText(msgText);
      }
    }
  };

  const handleInputChange = (val) => {
    setText(val);
    if (!socket || !activePeer || !activeConvId) return;
    socket.emit('typing', { conversationId: activeConvId, recipientId: activePeer._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('stop_typing', { conversationId: activeConvId, recipientId: activePeer._id });
    }, 1200);
  };

  // Pro gate for FreeMember
  if (!canMessage) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-amber-200 rounded-2xl p-10 text-center shadow-soft">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Real-Time Direct Messaging</h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
            Private 1-on-1 Socket.io messaging is reserved for <strong>NicheLink Pro</strong>{' '}
            members so inboxes stay thoughtful and spam-free.
          </p>
          <Link
            to="/pricing"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
          >
            <Crown className="w-4 h-4 text-amber-300" />
            Upgrade to Pro — $19/mo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white border border-stone-200 rounded-2xl shadow-soft overflow-hidden grid grid-cols-1 md:grid-cols-[310px_1fr] h-[calc(100vh-8rem)] min-h-[520px]">
        {/* Left: Conversations list */}
        <aside className="border-r border-stone-200 flex flex-col min-h-0">
          <div className="p-4 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h1 className="font-bold text-slate-900 text-lg">Messages</h1>
              <p className="text-[11px] text-slate-500">
                {onlineUsers.length} online now
              </p>
            </div>
            <button
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
              title="Start new chat"
            >
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No conversations yet. Click <strong>New</strong> to message a remote peer!
              </div>
            ) : (
              conversations.map((c) => {
                const peer = c.peer;
                if (!peer) return null;
                const isSelected = c._id === activeConvId;
                const isOnline = onlineUsers.includes(peer._id);
                return (
                  <button
                    key={c._id}
                    onClick={() => openChatWithUser(peer._id)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                      isSelected ? 'bg-indigo-50/70' : 'hover:bg-stone-50'
                    }`}
                  >
                    <Avatar src={peer.avatar} name={peer.name} size="md" online={isOnline} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {peer.name}
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold bg-indigo-600 text-white rounded-full">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {c.lastMessage?.text || peer.headline}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right: Chat window */}
        <section className="flex flex-col min-h-0 bg-stone-50/50">
          {!activePeer ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h2 className="font-bold text-slate-900">Your private inbox</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-xs">
                Select a conversation or start a new real-time chat with someone in your Tribes.
              </p>
              <button
                onClick={() => setPickerOpen(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                Start a conversation
              </button>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3.5 bg-white border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={activePeer.avatar}
                    name={activePeer.name}
                    size="md"
                    online={onlineUsers.includes(activePeer._id)}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 truncate">
                        {activePeer.name}
                      </span>
                      <RoleBadge role={activePeer.role} size="xs" />
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {onlineUsers.includes(activePeer._id) ? (
                        <span className="text-emerald-600 font-medium">● Online</span>
                      ) : (
                        activePeer.headline
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Say hello to {activePeer.name}! Messages deliver instantaneously.
                  </p>
                )}
                {messages.map((m) => {
                  const mine = (m.sender?._id || m.sender) === user._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                          mine
                            ? 'bg-indigo-600 text-white rounded-br-sm'
                            : 'bg-white text-slate-800 border border-stone-200 rounded-bl-sm'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {m.createdAt
                          ? formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })
                          : ''}
                      </span>
                    </div>
                  );
                })}
                {typingPeer && (
                  <div className="text-xs text-indigo-600 italic px-2">
                    {activePeer.name} is typing...
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input bar */}
              <form
                onSubmit={handleSend}
                className="p-3.5 bg-white border-t border-stone-200 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder={`Message ${activePeer.name}...`}
                  className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>

      {/* Member Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Start a new message</h3>
              <button onClick={() => setPickerOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 border-b border-stone-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  autoFocus
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search members by name or skill..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none"
                />
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
              {members.map((m) => (
                <button
                  key={m._id}
                  onClick={() => {
                    setPickerOpen(false);
                    openChatWithUser(m._id);
                  }}
                  className="w-full p-3.5 flex items-center gap-3 hover:bg-stone-50 text-left"
                >
                  <Avatar
                    src={m.avatar}
                    name={m.name}
                    size="md"
                    online={onlineUsers.includes(m._id)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {m.name}
                      </span>
                      <RoleBadge role={m.role} size="xs" />
                    </div>
                    <p className="text-xs text-slate-500 truncate">{m.headline}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
