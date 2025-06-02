// authUtils.js
export const refreshAccessToken = async () => {
  try {
    const response = await fetch("http://localhost:8081/api/auth/refresh-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ refresh_token: "dummy" }), 
    });

    const data = await response.json();

    if (response.ok && data.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
      return data.accessToken;
    } else {
      console.warn("Failed to refresh token:", data.error);
      return null;
    }
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
};
