import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/profile");
        setProfile(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  if (!profile) return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="p-5">Loading...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">My Profile</h1>
        <div className="card bg-base-100 p-6">
          <div className="flex items-center gap-4">
            <img src={profile.profileImage || "/no-image.png"} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
            <div>
              <h2 className="text-lg font-semibold">{profile.name}</h2>
              <p className="text-sm text-muted">{profile.email}</p>
              <p className="mt-2">Phone: {profile.phone || "-"}</p>
              <p>Address: {profile.address || "-"}</p>
              <p className="text-sm text-muted mt-2">Joined: {new Date(profile.createdAt).toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-6 text-right">
            <button className="btn btn-primary" onClick={() => navigate("/profile/edit")}>Edit Profile</button>
          </div>
        </div>
      </div>
    </div>
  );
}
