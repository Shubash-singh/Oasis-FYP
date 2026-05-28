import { useState, useEffect, useRef } from "react";
import { Search, Send, User, Circle, LogOut } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";
import axios from "axios";
import { format } from "date-fns";
import OwnerNav from "../../components/owner/OwnerNav";

const API_BASE_URL = "http://localhost:5000/api";

import useLogout from "../../hooks/useLogout";

export default function OwnerChat() {
    const { user } = useSelector((state) => state.auth);
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { socket, onlineUsers } = useChat();
    const currentUser = useSelector((state) => state.auth.user);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (selectedUser) {
            fetchMessages(selectedUser._id);
        }
    }, [selectedUser]);

    useEffect(() => {
        if (socket) {
            socket.on("newMessage", (message) => {
                if (selectedUser && (message.senderId === selectedUser._id || message.receiverId === selectedUser._id)) {
                    setMessages((prev) => [...prev, message]);
                }
                // Refresh conversations to show latest message or highlight new one
                fetchConversations();
            });
            return () => socket.off("newMessage");
        }
    }, [socket, selectedUser]);

    const fetchConversations = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${API_BASE_URL}/chat/conversations`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConversations(response.data);
        } catch (error) {
            console.error("Error fetching conversations:", error);
        }
    };

    const fetchMessages = async (userId) => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`${API_BASE_URL}/chat/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(response.data);
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser || !socket) return;

        const messageData = {
            senderId: currentUser._id,
            receiverId: selectedUser._id,
            message: newMessage.trim(),
        };

        // Emit to socket
        socket.emit("sendMessage", messageData);

        // Optimistically add to local messages
        const tempMessage = {
            ...messageData,
            _id: Date.now().toString(),
            createdAt: new Date().toISOString()
        };
        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage("");
    };

    const handleLogout = useLogout();


    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-800">Oasis <span className="text-[#C9A962]">Gateways</span></h1>
                    <p className="text-xs text-gray-500 mt-1">Hotel Owner Portal</p>
                </div>

                <OwnerNav />

                <div className="p-4 border-t border-gray-200">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-[#C9A962] rounded-full flex items-center justify-center">
                                <User size={20} className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || "Hotel Owner"}</p>
                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                        >
                            <LogOut size={14} />
                            Logout
                        </button>
                    </div>
                </div>
            </aside>
            {/* Chat Area Container */}
            <div className="flex-1 flex overflow-hidden m-8 bg-white rounded-2xl shadow-elegant border border-border">
                <div className="w-80 border-r border-border flex flex-col">
                    <div className="p-4 border-b border-border">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Messages</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A962]/20 focus:border-[#C9A962]"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {conversations.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 text-sm">
                                No conversations yet
                            </div>
                        ) : (
                            conversations.map((user) => (
                                <button
                                    key={user._id}
                                    onClick={() => setSelectedUser(user)}
                                    className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-border ${selectedUser?._id === user._id ? "bg-gray-50" : ""
                                        }`}
                                >
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-full bg-[#C9A962]/10 flex items-center justify-center text-[#C9A962]">
                                            <User size={24} />
                                        </div>
                                        {onlineUsers.includes(user._id) && (
                                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                        )}
                                    </div>
                                    <div className="flex-1 text-left">
                                        <h3 className="font-semibold text-gray-900 text-sm">{user.name}</h3>
                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-gray-50/30">
                    {selectedUser ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 bg-white border-b border-border flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#C9A962]/10 flex items-center justify-center text-[#C9A962]">
                                        <User size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{selectedUser.name}</h3>
                                        <div className="flex items-center gap-1.5">
                                            <Circle className={`w-2 h-2 fill-current ${onlineUsers.includes(selectedUser._id) ? "text-green-500" : "text-gray-300"}`} />
                                            <span className="text-xs text-gray-500">
                                                {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                                {isLoading ? (
                                    <div className="flex justify-center py-10">
                                        <div className="w-6 h-6 border-2 border-[#C9A962] border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : (
                                    messages.map((msg, idx) => {
                                        const isOwn = msg.senderId === currentUser._id;
                                        return (
                                            <div key={msg._id || idx} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                                                <div className={`max-w-[70%] rounded-2xl p-3 text-sm shadow-sm ${isOwn
                                                    ? "bg-[#C9A962] text-white rounded-tr-none"
                                                    : "bg-white text-gray-900 rounded-tl-none border border-border"
                                                    }`}>
                                                    <p>{msg.message}</p>
                                                    <p className={`text-[10px] mt-1 ${isOwn ? "text-white/70" : "text-gray-400"}`}>
                                                        {msg.createdAt ? format(new Date(msg.createdAt), "HH:mm") : ""}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-border flex gap-3">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 px-4 py-2 bg-gray-50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A962]/20 focus:border-[#C9A962]"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-2 bg-[#C9A962] text-white rounded-xl hover:bg-[#B38F48] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#C9A962]/20"
                                >
                                    <Send size={20} />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <Circle size={40} className="text-gray-200" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Select a Conversation</h3>
                            <p className="text-sm max-w-xs">
                                Choose a user from the sidebar to start chatting and manage their requests.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
