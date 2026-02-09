import { createContext, useContext, useEffect, useState } from "react";
import socketService from "../services/socketService";
import { useSelector } from "react-redux";

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [messages, setMessages] = useState([]);

    // Assuming user info is in redux store
    const user = useSelector((state) => state.auth.user);

    useEffect(() => {
        if (user) {
            const socketInstance = socketService.connect(user._id);
            setSocket(socketInstance);

            socketInstance.on("getOnlineUsers", (users) => {
                setOnlineUsers(users);
            });

            return () => {
                socketService.disconnect();
                setSocket(null);
            };
        } else {
            socketService.disconnect();
            setSocket(null);
        }
    }, [user]);

    return (
        <ChatContext.Provider value={{ socket, onlineUsers, messages, setMessages }}>
            {children}
        </ChatContext.Provider>
    );
};
