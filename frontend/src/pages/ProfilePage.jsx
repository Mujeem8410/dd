import { useState, useEffect } from "react";
import API from "../utils/api";
import { toast } from "react-toastify";
import Footer from "../components/Footer";

const ProfilePage = () => {
  const [user, setUser] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({ current: "", newPass: "" });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [waiting, setWaiting] = useState(false);

  // ✅ Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/profile/me");
        setUser(res.data);

        // If image is present from database
        if (res.data.profileImage) {
          setPreview(res.data.profileImage
            ? res.data.profileImage
            : res.data.profileImage);
        }

      } catch (err) {
        console.error("Failed to fetch profile:", err);
        toast.error("Failed to load profile");
      }
    };
    fetchProfile();
  }, []);

  const Location = () => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (userData.role === "doctor") {
      window.location.href = "/doctor/dashboard";
    } else if (userData.role === "patient") {
      window.location.href = "/patient/dashboard";
    } else {
      window.location.href = "/admin/dashboard";
    }
  };

  // ✅ Upload profile image
  const handleUploadImage = async (e) => {
    e.preventDefault();
    if (!imageFile) return toast.error("Please select an image");

    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      setWaiting(true);
      const res = await API.put("/profile/upload-profile-pic", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Image uploaded!");
      setWaiting(false);
      setUser(res.data);
      const userData = JSON.parse(localStorage.getItem("user"));
      userData.profileImage = res.data.profileImage;
      localStorage.setItem("user", JSON.stringify(userData));


      // Update preview after upload
      setPreview(res.data.profileImage);
    } catch (err) {
      toast.error(err.response?.data?.message || "Image upload failed");
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put("/profile/update", user);
      toast.success("Profile updated");
      localStorage.setItem("user", JSON.stringify(res.data));
      setTimeout(() => {
        Location();
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.current === passwords.newPass) {
      return toast.error("Current and new passwords cannot be the same");
    }
    try {
      await API.put("/profile/change-password", passwords);
      toast.success("Password changed successfully");
      setPasswords({ current: "", newPass: "" });
      setTimeout(() => {
        Location();
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Password update failed");
    }
  };


  return (
    <>
      {waiting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <span className="text-white text-xl">Updating Profile...</span>
        </div>
      )}
      <div className="max-w-xl mx-auto p-6 mt-10 bg-white shadow-md rounded">
        <h2 className="text-2xl font-bold text-blue-600 mb-6 text-center">Profile Management</h2>

      {/* Upload Profile Picture */}
      <form onSubmit={handleUploadImage} className="mt-6 space-y-4 flex flex-col items-center">
        <label className="cursor-pointer relative w-32 h-32">
          <img
            src={
              preview ||
              "https://images.unsplash.com/photo-1544502062-f82887f03d1c?q=80&w=959&auto=format&fit=crop"
            }
            alt="Profile"
            className="w-32 h-32 object-cover rounded-full border-4 border-gray-300 shadow"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setImageFile(file);
                setPreview(URL.createObjectURL(file));
              }
            }}
            className="absolute inset-0 opacity-0 cursor-pointer"
            required
          />
        </label>

        <button
          type="submit"
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          Upload Image
        </button>
      </form>

      {/* Update Profile Info */}
      <form onSubmit={handleUpdateProfile} className="space-y-4 mt-4">
        <input
          type="text"
          value={user.name}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
          placeholder="Name"
          className="w-full border p-2 rounded"
          required
        />
        <input
          type="email"
          value={user.email}
          disabled
          className="w-full border p-2 rounded bg-gray-100"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Update Profile
        </button>
      </form>

      <hr className="my-6" />

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="space-y-4">
        <input
          type="password"
          value={passwords.current}
          onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
          placeholder="Current Password"
          className="w-full border p-2 rounded"
          required
        />
        <input
          type="password"
          value={passwords.newPass}
          onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
          placeholder="New Password"
          className="w-full border p-2 rounded"
          required
        />
        <div className="flex justify-between">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Change Password
          </button>
          <button
            type="button"
            className="bg-sky-500 text-white px-4 py-2 rounded hover:bg-sky-600"
            onClick={Location}
          >
            Dashboard
          </button>
        </div>
      </form>
    </div>
    <Footer />
  </>
  );
};

export default ProfilePage;
