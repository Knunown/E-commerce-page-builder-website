export const formatChatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const isToday = d.toDateString() === now.toDateString();
  const isYesterday = d.toDateString() === yesterday.toDateString();

  if (isToday) return "Hôm nay";
  if (isYesterday) return "Hôm qua";

  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const shouldShowDateSeparator = (messages, idx) => {
  if (!messages || messages.length === 0 || idx < 0 || idx >= messages.length) return false;
  if (idx === 0) return true;
  
  const currMsg = messages[idx];
  const prevMsg = messages[idx - 1];
  
  if (!currMsg.createdAt || !prevMsg.createdAt) return false;
  
  const currDate = new Date(currMsg.createdAt).toDateString();
  const prevDate = new Date(prevMsg.createdAt).toDateString();
  
  return currDate !== prevDate;
};
