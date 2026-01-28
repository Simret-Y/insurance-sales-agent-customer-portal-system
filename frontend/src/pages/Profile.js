import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [profilePicture, setProfilePicture] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const updateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      if (profilePicture) {
        formData.append("profilePicture", profilePicture);
      }

      const { data } = await API.put("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (data.success) {
        // Update context state (which also updates localStorage)
        updateUser(data.user);
        setMessage({ text: "Profile updated successfully", type: "success" });
      }
    } catch (err) {
      console.error("Profile update error:", err);
      setMessage({ text: err.response?.data?.message || "Failed to update profile", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-xl mx-auto mt-10 p-8 bg-white dark:bg-gray-800 border rounded-xl shadow-lg">
        <h2 className="text-3xl font-extrabold mb-6 text-gray-900 dark:text-white">Account Profile</h2>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg font-medium ${message.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={updateProfile} className="space-y-6">
          <div className="flex flex-col items-center mb-6">
            {profilePicture ? (
              <img src={URL.createObjectURL(profilePicture)} alt="Preview" className="w-24 h-24 rounded-full object-cover border-4 border-blue-500 mb-2" />
            ) : user.profilePicture?.url ? (
              <img src={`${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${user.profilePicture.url}`} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 mb-2" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold border-4 border-gray-200 mb-2">
                {(fullName || "U")[0].toUpperCase()}
              </div>
            )}
            <label className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline text-sm font-semibold">
              Change Photo
              <input type="file" className="hidden" accept="image/*" onChange={(e) => setProfilePicture(e.target.files[0])} />
            </label>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input
              type="text"
              className="w-full border p-3 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
            <input
              type="email"
              className="w-full border p-3 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
            <input
              type="text"
              className="w-full border p-3 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-md"
            disabled={loading}
          >
            {loading ? "Updating..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
