import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { fetchJSON } from "../lib/api";
import { connectSocket, disconnectSocket, sendMessage, onReceiveMessage, offReceiveMessage } from "../lib/socket";
import { formatChatDate, shouldShowDateSeparator } from "../lib/utils";

export default function Chatbox() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isAIMode, setIsAIMode] = useState(true); // Mặc định là AI mode
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      connectSocket(user.id, false);
      loadMessages();
      onReceiveMessage((data) => {
        if (data.senderModel === "Admin") {
          setMessages((prev) => [...prev, { ...data, isAI: false }]);
          // Nếu nhận được tin nhắn từ Admin thật, tự động tắt AI mode
          setIsAIMode(false);
        }
      });
    }
    return () => {
      offReceiveMessage();
      disconnectSocket();
    };
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const loadMessages = async () => {
    if (!user) return;
    try {
      const data = await fetchJSON(`/api/messages/${user.id}`);
      setMessages(data);
    } catch (error) {
      console.error("Lỗi tải tin nhắn:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const currentMsg = newMessage;
    setNewMessage("");

    if (isAIMode) {
      // Chế độ AI
      const userMsg = {
        content: currentMsg,
        senderModel: "User",
        createdAt: new Date().toISOString(),
        isAI: true,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      try {
        const aiResponse = await fetchJSON("/api/messages/ai-chat", {
          method: "POST",
          body: JSON.stringify({ content: currentMsg }),
        });
        setMessages((prev) => [...prev, { ...aiResponse, isAI: true }]);
      } catch (error) {
        console.error("AI Error:", error);
      } finally {
        setIsTyping(false);
      }
    } else {
      // Chế độ nhân viên
      const messageData = {
        content: currentMsg,
        senderModel: "User",
        user: user.id,
      };

      try {
        const savedMessage = await fetchJSON("/api/messages", {
          method: "POST",
          body: JSON.stringify(messageData),
        });

        sendMessage({
          ...savedMessage,
          senderName: user.name,
        });

        setMessages((prev) => [...prev, { ...savedMessage, isAI: false }]);
      } catch (error) {
        console.error("Lỗi gửi tin nhắn:", error);
      }
    }
  };

  if (!user) return null;

  const filteredMessages = messages.filter((msg) => {
    if (isAIMode) {
      return msg.isAI === true;
    } else {
      return msg.isAI === false;
    }
  });

  return (
    <div style={{
      position: "fixed",
      bottom: "20px",
      right: "20px",
      zIndex: 9999,
    }}>
      {isOpen && (
        <div style={{
          width: "350px",
          height: "450px",
          background: "#fff",
          borderRadius: "15px",
          boxShadow: "0 5px 30px rgba(0,0,0,0.15)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          transition: "all 0.3s ease",
        }}>
          <div style={{
            padding: "15px",
            background: "#e8192c",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px" }}>💬</span>
              <strong>Hỗ trợ ToyShop</strong>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{
                background: "none",
                border: "none",
                color: "#fff",
                fontSize: "20px",
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <>
            <div style={{
              padding: "8px 15px",
              background: "#f1f1f1",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "12px",
              borderBottom: "1px solid #eee",
            }}>
              <span style={{ color: "#666" }}>
                Đang chat với: <strong>{isAIMode ? "AI Bot" : "Nhân viên"}</strong>
              </span>
              <button 
                onClick={() => setIsAIMode(!isAIMode)}
                style={{
                  padding: "2px 8px",
                  borderRadius: "10px",
                  border: "1px solid #e8192c",
                  background: isAIMode ? "#fff" : "#e8192c",
                  color: isAIMode ? "#e8192c" : "#fff",
                  fontSize: "11px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {isAIMode ? "Gặp nhân viên" : "Dùng AI Bot"}
              </button>
            </div>

              <div style={{
                flex: 1,
                overflowY: "auto",
                padding: "15px",
                background: "#f9f9f9",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}>
                {filteredMessages.length === 0 ? (
                  <div style={{
                    textAlign: "center",
                    color: "#999",
                    marginTop: "50px",
                  }}>
                    <div style={{ fontSize: "30px", marginBottom: "10px" }}>💬</div>
                    <p>{isAIMode ? "Chào bạn! Tôi là AI Bot. Tôi có thể giúp gì cho bạn?" : "Chào bạn! Nhân viên sẽ hỗ trợ bạn ngay."}</p>
                  </div>
                ) : (
                  filteredMessages.map((msg, idx) => (
                    <React.Fragment key={idx}>
                      {shouldShowDateSeparator(filteredMessages, idx) && (
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          margin: "20px 0",
                          color: "#999",
                          fontSize: "12px",
                          fontWeight: "500",
                        }}>
                          <div style={{ flex: 1, height: "1px", background: "#eee" }}></div>
                          <span style={{ padding: "0 10px" }}>
                            {formatChatDate(msg.createdAt)}
                          </span>
                          <div style={{ flex: 1, height: "1px", background: "#eee" }}></div>
                        </div>
                      )}
                      <div style={{
                        display: "flex",
                        justifyContent: msg.senderModel === "User" ? "flex-end" : "flex-start",
                      }}>
                        <div style={{
                          maxWidth: "75%",
                          padding: "10px 15px",
                          borderRadius: msg.senderModel === "User" ? "15px 15px 0 15px" : "15px 15px 15px 0",
                          background: msg.senderModel === "User" ? "#e8192c" : "#fff",
                          color: msg.senderModel === "User" ? "#fff" : "#333",
                          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                          wordBreak: "break-word",
                        }}>
                          <p style={{ margin: 0 }}>{msg.content}</p>
                          {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                            <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                              {msg.suggestedProducts.map((p, pIdx) => (
                                <Link 
                                  key={pIdx} 
                                  href={`/products/${p.slug}`}
                                  style={{
                                    display: "flex",
                                    gap: "10px",
                                    padding: "8px",
                                    background: "#f8f8f8",
                                    borderRadius: "8px",
                                    textDecoration: "none",
                                    color: "#333",
                                    border: "1px solid #eee",
                                    transition: "background 0.2s"
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = "#f0f0f0"}
                                  onMouseLeave={(e) => e.currentTarget.style.background = "#f8f8f8"}
                                >
                                  <img src={p.imageUrl} style={{ width: "40px", height: "40px", borderRadius: "4px", objectFit: "cover" }} />
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                                    <div style={{ fontSize: "11px", color: "#e8192c", fontWeight: "bold" }}>{p.price?.toLocaleString()}đ</div>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          )}
                          <span style={{
                            fontSize: "10px",
                            opacity: 0.7,
                            display: "block",
                            textAlign: "right",
                            marginTop: "5px",
                          }}>
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "Đang gửi..."}
                          </span>
                        </div>
                      </div>
                    </React.Fragment>
                  ))
                )}
                {isTyping && isAIMode && (
                  <div style={{ display: "flex", justifyContent: "flex-start" }}>
                    <div style={{
                      padding: "10px 15px",
                      borderRadius: "15px 15px 15px 0",
                      background: "#fff",
                      color: "#999",
                      boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                      fontSize: "12px",
                      fontStyle: "italic",
                    }}>
                      AI Bot đang trả lời...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} style={{
                padding: "15px",
                borderTop: "1px solid #eee",
                display: "flex",
                gap: "10px",
              }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  style={{
                    flex: 1,
                    padding: "10px 15px",
                    border: "1px solid #ddd",
                    borderRadius: "25px",
                    outline: "none",
                    fontSize: "14px",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    width: "40px",
                    height: "40px",
                    border: "none",
                    borderRadius: "50%",
                    background: "#e8192c",
                    color: "#fff",
                    fontSize: "18px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ➤
                </button>
              </form>
            </>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "55px",
          height: "55px",
          borderRadius: "50%",
          background: "#e8192c",
          border: "none",
          color: "#fff",
          fontSize: "24px",
          cursor: "pointer",
          boxShadow: "0 5px 20px rgba(232,25,44,0.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isOpen ? "×" : "💬"}
      </button>
    </div>
  );
}