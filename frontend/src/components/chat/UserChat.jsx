import { useState, useEffect, useRef } from "react";
import { Send, X, User } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useSelector } from "react-redux";
import axios from "axios";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE_URL = "http://localhost:5000/api";

export default function UserChat({ ownerId, ownerName, onClose }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { socket } = useChat();
    const currentUser = useSelector((state) => state.auth.user);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (ownerId) {
            fetchMessages(ownerId);
        }
    }, [ownerId]);

    useEffect(() => {
        if (socket) {
            socket.on("newMessage", (message) => {
                if (message.senderId === ownerId || message.receiverId === ownerId) {
                    setMessages((prev) => [...prev, message]);
                }
            });
            return () => socket.off("newMessage");
        }
    }, [socket, ownerId]);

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
        if (!newMessage.trim() || !ownerId || !socket) return;

        const messageData = {
            senderId: currentUser._id,
            receiverId: ownerId,
            message: newMessage.trim(),
        };

        socket.emit("sendMessage", messageData);

        const tempMessage = {
            ...messageData,
            _id: Date.now().toString(),
            createdAt: new Date().toISOString()
        };
        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage("");
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-border flex flex-col z-[100]"
        >
            {/* Header */}
            <div className="p-4 bg-[#C5A059] text-white rounded-t-2xl flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                        <User size={18} />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">Chat with {ownerName || "Host"}</h3>
                        <p className="text-[10px] opacity-80">Usually replies in minutes</p>
                    </div>
                </div>
                <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <div className="w-5 h-5 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-gray-400 text-xs">Start a conversation with the host!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isOwn = msg.senderId === currentUser._id;
                        return (
                            <div key={msg._id || idx} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] rounded-xl p-2.5 text-xs shadow-sm ${isOwn
                                    ? "bg-[#C5A059] text-white rounded-tr-none"
                                    : "bg-white text-gray-800 rounded-tl-none border border-border"
                                    }`}>
                                    <p>{msg.message}</p>
                                    <p className={`text-[8px] mt-1 ${isOwn ? "text-white/70" : "text-gray-400"}`}>
                                        {msg.createdAt ? format(new Date(msg.createdAt), "HH:mm") : ""}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-border flex gap-2 rounded-b-2xl">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 bg-gray-50 border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#C5A059]/20 focus:border-[#C5A059]"
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="p-2 bg-[#C5A059] text-white rounded-lg hover:bg-[#B38F48] transition-colors disabled:opacity-50"
                >
                    <Send size={16} />
                </button>
            </form>
        </motion.div>
    );
}
