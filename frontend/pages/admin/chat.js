import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../context/AuthContext";
import { fetchJSON } from "../../lib/api";
import { connectSocket, disconnectSocket, sendMessage, onReceiveMessage, offReceiveMessage } from "../../lib/socket";
import AdminLayout from "../../components/AdminLayout";
import Link from "next/link";
import { formatChatDate, shouldShowDateSeparator } from "../../lib/utils";

export default function AdminChat() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [connectedUsers, setConnectedUsers] = useState({});
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
  if (user && user.role === "admin") {
    connectSocket(null, true);
    loadConversations();

    onReceiveMessage((data) => {
      if (data.senderModel === "User") {
        const userId = data.sender._id || data.sender;
        setConversations((prev) => {
          const exists = prev.find((c) => c.userId === userId);
          if (!exists) {
            return [{ userId, name: data.senderName || "User", lastMessage: data.content, lastTime: data.createdAt }, ...prev];
          }
          return prev.map((c) =>
            c.userId === userId ? { ...c, lastMessage: data.content, lastTime: data.createdAt } : c
          );
        });
        // Use functional update to read latest selectedUser without adding it to deps
        setSelectedUser((currentSelected) => {
          if (currentSelected && currentSelected._id === userId) {
            setMessages((prev) => [...prev, data]);
          }
          return currentSelected;
        });
      }
      // Remove the Admin branch entirely — handleSendMessage already adds it
    });
  }

  return () => {
    offReceiveMessage();
    disconnectSocket();
  };
}, [user]); // Remove selectedUser from deps

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversations = async () => {
    try {
      const data = await fetchJSON("/api/messages/admin/all");
      setConversations(data);
    } catch (error) {
      console.error("Lỗi tải hội thoại:", error);
    }
  };

  const loadMessages = async (userId) => {
    try {
      const data = await fetchJSON(`/api/messages/${userId}`);
      setMessages(data);
    } catch (error) {
      console.error("Lỗi tải tin nhắn:", error);
    }
  };

  const selectUser = (conv) => {
    setSelectedUser({ _id: conv.userId, name: conv.name });
    loadMessages(conv.userId);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const messageData = {
      content: newMessage,
      senderModel: "Admin",
      user: selectedUser._id,
    };

    try {
      const savedMessage = await fetchJSON("/api/messages", {
        method: "POST",
        body: JSON.stringify(messageData),
      });

      sendMessage({
        ...savedMessage,
        recipient: selectedUser._id,
        senderName: user.name,
      });

      setMessages((prev) => [...prev, savedMessage]);
      setNewMessage("");
    } catch (error) {
      console.error("Lỗi gửi tin nhắn:", error);
    }
  };

  if (authLoading) return <div>Đang tải...</div>;
  if (!user || user.role !== "admin") return null;

  return (
    <AdminLayout title="Hỗ trợ khách hàng">
      <div style={{
        display: "flex",
        height: "calc(100vh - 120px)",
        background: "var(--glass-bg)",
        borderRadius: "15px",
        overflow: "hidden",
        boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
      }}>
        <div style={{
          width: "300px",
          background: "var(--bg-dark)",
          borderRight: "1px solid var(--glass-border)",
          display: "flex",
          flexDirection: "column",
        }}>
          <div style={{
            padding: "20px",
            borderBottom: "1px solid var(--glass-border)",
          }}>
            <h3 style={{ margin: 0, color: "#fff" }}>Tin nhắn</h3>
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {conversations.length === 0 ? (
              <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)" }}>
                Chưa có tin nhắn nào
              </div>
            ) : (
              conversations.map((conv, idx) => (
                <div
                  key={idx}
                  onClick={() => selectUser(conv)}
                  style={{
                    padding: "15px 20px",
                    borderBottom: "1px solid var(--glass-border)",
                    cursor: "pointer",
                    background: selectedUser?._id === conv.userId ? "rgba(255,255,255,0.1)" : "transparent",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = selectedUser?._id === conv.userId ? "rgba(255,255,255,0.1)" : "transparent"}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "5px" }}>
                    <div style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      background: "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "bold",
                    }}>
                      {conv.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: "#fff", fontWeight: "600", fontSize: "14px", display: "flex", alignItems: "center", gap: "5px" }}>
                        {conv.name}
                        {conv.isAI && (
                          <span style={{ fontSize: "10px", background: "rgba(255,255,255,0.1)", padding: "2px 5px", borderRadius: "4px", color: "var(--text-muted)" }}>
                            AI
                          </span>
                        )}
                      </div>
                      <div style={{ color: "var(--text-muted)", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {conv.lastMessage}
                      </div>
                    </div>
                    <div style={{ color: "var(--text-muted)", fontSize: "10px" }}>
                      {conv.lastTime ? new Date(conv.lastTime).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--bg-main)" }}>
          {selectedUser ? (
            <>
              <div style={{
                padding: "15px 20px",
                borderBottom: "1px solid var(--glass-border)",
                background: "var(--bg-dark)",
                display: "flex",
                alignItems: "center",
                gap: "15px",
              }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: "bold",
                }}>
                  {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div>
                  <div style={{ color: "#fff", fontWeight: "600" }}>{selectedUser.name}</div>
                  <div style={{ color: "var(--success)", fontSize: "12px" }}>Đang hoạt động</div>
                </div>
              </div>

              <div style={{
                flex: 1,
                overflowY: "auto",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "15px",
              }}>
                {messages.map((msg, idx) => (
                  <React.Fragment key={idx}>
                    {shouldShowDateSeparator(messages, idx) && (
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        margin: "15px 0",
                        color: "var(--text-muted)",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}>
                        <div style={{ flex: 1, height: "1px", background: "var(--glass-border)" }}></div>
                        <span style={{ padding: "0 15px" }}>
                          {formatChatDate(msg.createdAt)}
                        </span>
                        <div style={{ flex: 1, height: "1px", background: "var(--glass-border)" }}></div>
                      </div>
                    )}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: msg.senderModel === "Admin" ? "flex-end" : "flex-start",
                      }}
                    >
                      <div style={{
                        maxWidth: "70%",
                        padding: "12px 18px",
                        borderRadius: msg.senderModel === "Admin" ? "15px 15px 0 15px" : "15px 15px 15px 0",
                        background: msg.senderModel === "Admin" ? (msg.isAI ? "#6b7280" : "var(--primary)") : "#fff",
                        color: msg.senderModel === "Admin" ? "#fff" : "#333",
                        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                        wordBreak: "break-word",
                      }}>
                        <div style={{ 
                          fontSize: "10px", 
                          fontWeight: "800", 
                          marginBottom: "5px", 
                          opacity: 0.8,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px"
                        }}>
                          <span>
                            {msg.senderModel === "Admin" 
                              ? (msg.isAI ? "🤖 AI BOT" : "👨‍💼 ADMIN") 
                              : (msg.isAI ? "👤 KHÁCH HÀNG (AI Chat)" : "👤 KHÁCH HÀNG (Admin Chat)")}
                          </span>
                        </div>
                        <p style={{ margin: 0, marginBottom: "5px" }}>{msg.content}</p>
                        {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                          <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                            {msg.suggestedProducts.map((p, pIdx) => (
                              <Link 
                                key={pIdx} 
                                href={`/products/${p.slug}`}
                                target="_blank"
                                style={{
                                  display: "flex",
                                  gap: "10px",
                                  padding: "8px",
                                  background: "rgba(255,255,255,0.1)",
                                  borderRadius: "8px",
                                  textDecoration: "none",
                                  color: msg.senderModel === "Admin" ? "#fff" : "#333",
                                  border: "1px solid rgba(255,255,255,0.1)",
                                  transition: "background 0.2s"
                                }}
                              >
                                <img src={p.imageUrl} style={{ width: "40px", height: "40px", borderRadius: "4px", objectFit: "cover" }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: "12px", fontWeight: "bold", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                                  <div style={{ fontSize: "11px", color: msg.senderModel === "Admin" ? "#fff" : "#e8192c", fontWeight: "bold", opacity: 0.9 }}>{p.price?.toLocaleString()}đ</div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}
                        <span style={{
                          fontSize: "11px",
                          opacity: 0.7,
                          display: "block",
                          textAlign: "right",
                        }}>
                          {new Date(msg.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} style={{
                padding: "20px",
                borderTop: "1px solid var(--glass-border)",
                background: "var(--bg-dark)",
                display: "flex",
                gap: "15px",
              }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  style={{
                    flex: 1,
                    padding: "12px 20px",
                    borderRadius: "25px",
                    border: "1px solid var(--glass-border)",
                    background: "rgba(255,255,255,0.05)",
                    color: "#fff",
                    fontSize: "14px",
                    outline: "none",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    width: "45px",
                    height: "45px",
                    borderRadius: "50%",
                    border: "none",
                    background: "var(--primary)",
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
          ) : (
            <div style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
            }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "50px", marginBottom: "15px" }}>💬</div>
                <p>Chọn một cuộc trò chuyện để bắt đầu</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}