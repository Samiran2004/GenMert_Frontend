import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { toast } from "react-hot-toast";
import { setCredentials } from "../redux/slices/authSlice";

export default function EditProfile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);

  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (authUser) {
      setForm({ name: authUser.name || "", phone: authUser.phone || "", address: authUser.address || "" });
    }
  }, [authUser]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("name", form.name);
      data.append("phone", form.phone);
      data.append("address", form.address);
      if (file) data.append("image", file);

      const res = await api.put("/profile", data, { headers: { "Content-Type": "multipart/form-data" } });

      toast.success("Profile updated");

      // update auth user in store and localStorage
      const token = localStorage.getItem("token");
      dispatch(setCredentials({ user: { ...res.data, email: res.data.email }, token }));

      navigate("/profile");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Edit Profile</h1>
        <form className="card bg-base-100 p-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label">Name</label>
            <input name="name" value={form.name} onChange={handleChange} className="input input-bordered w-full" />
          </div>

          <div>
            <label className="label">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="input input-bordered w-full" />
          </div>

          <div>
            <label className="label">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} className="textarea textarea-bordered w-full" />
          </div>

          <div>
            <label className="label">Profile Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <div className="text-right">
            <button className="btn btn-primary" type="submit">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
