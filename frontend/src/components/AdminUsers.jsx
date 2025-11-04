import React, { useEffect, useState } from "react";
import AdminNavbar from "./AdminNavbar";
import API from "../utils/api";
import { toast } from "react-toastify";
import Avatar from "./Avatar";
import { Link } from "react-router-dom";
import { saveAs } from "file-saver";
import Footer from "./Footer";
const AdminUsers = () => {
  const [users, setUsers] = useState([]);


  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      if (!err.response?.data?.message?.toLowerCase().includes("token"))
        toast.error(err.response?.data?.message || err.message);

    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this user?")
    ) return;
    try {
      await API.delete(`/admin/users/${id}`);
      fetchUsers();
      toast.success("User deleted successfully!");
    } catch (err) {
      if (!err.response?.data?.message?.toLowerCase().includes("token"))
        toast.error(err.response?.data?.message || err.message);

    }
  };

  const handleApprove = async (id) => {
    try {
      const res = await API.put(`/admin/doctors/approve/${id}`);
      toast.success(res.data.message);
      fetchUsers();
    } catch (err) {
      if (!err.response?.data?.message?.toLowerCase().includes("token"))
        toast.error(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  const handleExportUsers = async () => {
    try {
      const res = await API.get("/admin/export/users", {
        responseType: "blob", // important for file download
      });

      // File ka naam set karke save
      saveAs(res.data, "users.csv");
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  return (
    <div className="mt-20">
      <AdminNavbar />
      <div className="p-6">
        <div className="flex justify-between items-center ">
          <Link to="/admin/dashboard" className="bg-blue-400 text-white px-4 py-2 rounded-md">Dashboard</Link>
          <h1 className="text-2xl font-bold text-red-700 mb-4 mx-2">Manage Users

          </h1>
          <span className="float-right">
            <button onClick={handleExportUsers} className="bg-blue-400 text-white px-4 py-2 rounded">
              Export Users CSV
            </button>
          </span>

        </div>


        <div className="overflow-x-auto">
          <table className="min-w-full border text-sm text-left mt-2">
            <thead className="bg-blue-100 text-xl">
              <tr>
                <th className="px-4 py-2 border">Name</th>
                <th className="px-4 py-2 border">Email</th>
                <th className="px-4 py-2 border">Role</th>
                <th className="px-4 py-2 border">Status</th>
                <th className="px-4 py-2 border text-center">Approved</th>
                <th className="px-4 py-2 border text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.filter((u) => u.role !== "admin").map((u) => (
                <tr key={u._id} className="border-t text-base hover:bg-blue-50">
                  <td className="px-4 py-2 flex items-center"><span className="mr-1"><Avatar src={u.profileImage} size={35} /></span>{u.name}</td>
                  <td className="px-4 py-2">{u.email}</td>
                  <td className="px-4 py-2 capitalize">{u.role === "doctor" ? `Doctor (${u.specialization})` : "Patient"}</td>
                  <td className="px-4 py-2">
                    {u.role === "doctor"
                      ? u.isApproved
                        ? "Approved ✅"
                        : "⏳ Pending"
                      : "Approved"}
                  </td>
                  <td className="px-4 py-2 text-center space-x-2">
                    {u.role === "doctor" ? (
                      !u.isApproved ? (
                        <button
                          onClick={() => handleApprove(u._id)}
                          className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                        >
                          Approve
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">Already Approved</span>
                      )
                    ) : (
                      <span className="text-gray-500 font-semibold">No Need</span>
                    )}


                  </td>

                  <td className="px-4 py-2 text-center space-x-2">
                    <button
                      onClick={() => handleDelete(u._id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>


                  </td>

                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminUsers;
