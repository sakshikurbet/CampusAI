
const API_BASE_URL = "http://127.0.0.1:8000";

// Login
export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      username: email,
      password: password,
      grant_type: "password",
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Login failed. Check your credentials.");
  }

  return data;
}

// Get all announcements
export async function getAnnouncements(token) {
  const response = await fetch(`${API_BASE_URL}/api/announcements`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to load announcements.");
  }

  return data;
}

// Create an announcement (Admin only)
export async function createAnnouncement(token, announcement) {
  const response = await fetch(`${API_BASE_URL}/api/announcements`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(announcement),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create announcement.");
  }

  return data;
}

export async function sendAIMessage(token, message) {
  const response = await fetch("http://127.0.0.1:8000/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to get an AI response.");
  }

  return data;
}

export async function updateAnnouncement(token, id, announcement) {
  const response = await fetch(
    `${API_BASE_URL}/api/announcements/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(announcement),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update announcement.");
  }

  return data;
}

export async function deleteAnnouncement(token, id) {
  const response = await fetch(
    `${API_BASE_URL}/api/announcements/${id}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to delete announcement.");
  }

  return data;
}
