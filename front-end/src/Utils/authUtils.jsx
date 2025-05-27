// authUtils.js
export const refreshAccessToken = async () => {
  try {
    const response = await fetch("http://localhost:8081/api/auth/refresh-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // include the refresh token cookie
      body: JSON.stringify({ refresh_token: "dummy" }), // just to trigger cookie read on server
    });

    const data = await response.json();

    if (response.ok && data.access_token) {
      localStorage.setItem("access_token", data.access_token);
      return data.access_token;
    } else {
      console.warn("Failed to refresh token:", data.error);
      return null;
    }
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
};
