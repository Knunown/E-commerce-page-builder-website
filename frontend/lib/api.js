export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export async function fetchJSON(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  let res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: options.credentials || "include" // Important for cookies
  });

  if (res.status === 401 && accessToken && path !== "/api/auth/refresh") {
    // Attempt refresh
    try {
      const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        credentials: "include"
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        accessToken = data.accessToken;
        // Retry original request
        headers["Authorization"] = `Bearer ${accessToken}`;
        const retryRes = await fetch(`${API_BASE}${path}`, {
          ...options,
          headers,
          credentials: "include"
        });
        if (!retryRes.ok) {
          const text = await retryRes.text();
          let error;
          try {
            error = JSON.parse(text).message || text;
          } catch (e) {
            error = text || "Request failed";
          }
          throw new Error(error);
        }
        return retryRes.json();
      } else {
        // Refresh failed (e.g. refresh token expired)
        accessToken = null;
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }
    } catch (err) {
      accessToken = null;
      throw err;
    }
  }

  if (!res.ok) {
    const text = await res.text();
    let error;
    try {
      error = JSON.parse(text).message || text;
    } catch (e) {
      error = text || "Request failed";
    }
    throw new Error(error);
  }
  
  if (res.status === 204) return null;
  return res.json();
}

export async function uploadFile(path, formData) {
  const headers = {};

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  let res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: formData,
    credentials: "include"
  });

  if (res.status === 401 && accessToken && path !== "/api/auth/refresh") {
    // Attempt refresh
    try {
      const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        credentials: "include"
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        accessToken = data.accessToken;
        // Retry original request
        headers["Authorization"] = `Bearer ${accessToken}`;
        res = await fetch(`${API_BASE}${path}`, {
          method: "POST",
          headers,
          body: formData,
          credentials: "include"
        });
      } else {
        accessToken = null;
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }
    } catch (err) {
      accessToken = null;
      throw err;
    }
  }

  if (!res.ok) {
    const text = await res.text();
    let error;
    try {
      error = JSON.parse(text).message || text;
    } catch (e) {
      error = text || "Request failed";
    }
    throw new Error(error);
  }

  return res.json();
}
