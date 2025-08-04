import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import Avatar from "./Avatar";

const UserAvatar = ({ name }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="relative inline-block text-left">
      <div
        className="flex items-center cursor-pointer space-x-2"
        onClick={() => setOpen(!open)}
      >
        <Avatar src={user?.profileImage} size={40} />


        <span className="text-red-600 text-xl font-bold hidden sm:inline">{name}</span>

      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-white rounded shadow-lg z-50 text-black">
          <button
            onClick={() => navigate("/profile")}
            className="block px-4 py-2 hover:bg-gray-100 w-full text-left"
          >
            Profile
          </button>
          <button
            onClick={handleLogout}
            className="block px-4 py-2 hover:bg-gray-100 w-full text-left"
          >
            Logout
          </button>

        </div>
      )}
    </div>
  );
};

export default UserAvatar;
