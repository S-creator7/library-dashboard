import api from "./api";

export const loginUser = async (username, password) => {
  try {
    const response = await api.post("/v1/library/login", {
      username,
      password,
    });

    // Example: save token if successful
    if (response.data?.resources?.data?.token) {
      localStorage.setItem("token", response.data.resources.data.token);
    }

    return response.data;
  } catch (error) {
    console.error("Login error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Network Error" };
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await api.post("/v1/library/forgot-password", { email });
    return response.data;
  } catch (error) {
    console.error("Forgot password error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Network Error" };
  }
};

export const resetPassword = async (token, password) => {
  try {
    const response = await api.post("/v1/library/reset-password", {
      token,
      password,
    });
    return response.data;
  } catch (error) {
    console.error("Reset password error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Network Error" };
  }
};

export const changePassword = async (current_password, new_password) => {
  try {
    const response = await api.post("/v1/library/change-password", {
      current_password,
      new_password,
    });
    return response.data;
  } catch (error) {
    console.error("Change password error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Network Error" };
  }
};

export const getProfile = async () => {
  try {
    const response = await api.get("/v1/library/profile");

    return response.data?.resources?.data || response.data;
  } catch (error) {
    console.error("Profile Error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Network Error" };
  }
};

export const SELF_EDITABLE_PROFILE_FIELDS = [
  "phone_number",
  "gender",
  "dob",
  "department",
  "address",
  "user_address",
  "profile",
  "cover",
  "documents",
];

/**
 * 📝 Update profile details
 * PUT /v1/library/profile
 * Accepts FormData or object with self-editable fields
 */
export const updateProfile = async (profileData) => {
  try {
    let formData;

    if (profileData instanceof FormData) {
      formData = profileData;
    } else {
      formData = new FormData();
      Object.entries(profileData).forEach(([key, value]) => {
        if (!SELF_EDITABLE_PROFILE_FIELDS.includes(key)) return;
        if (value === null || value === undefined || value === "") return;

        if (Array.isArray(value)) {
          value.forEach((item) => {
            if (item) formData.append(key, item);
          });
        } else {
          formData.append(key, value);
        }
      });
    }

    const response = await api.put("/v1/library/profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Profile update error:", error.response?.data || error.message);
    throw error.response?.data || { message: "Failed to update profile" };
  }
};

/**
 * 🖼️ Resolve asset URL to correct storage endpoint
 * Handles backend mapping discrepancies between /storage/file and /storage/profile
 */
export const resolveAssetUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("blob:") || url.startsWith("data:")) return url;

  // The backend stores image assets under /storage/profile/
  // but sometimes returns them prefixed with /storage/file/
  if (url.includes("/storage/file/") && url.match(/\.(png|jpe?g|webp|gif|svg)$/i)) {
    return url.replace("/storage/file/", "/storage/profile/");
  }

  return url;
};
