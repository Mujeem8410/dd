// src/components/Navbar.jsx
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center fixed w-full z-50 top-0 ">
      <h1 className="text-3xl font-bold text-red-600">DocMeet</h1>
      <div className="space-x-4">
        <Link to="/login" className="text-blue-600 hover:underline text-2xl">Login</Link>
        <Link to="/register" className="text-green-600 hover:underline text-2xl">Register</Link>
      </div>
    </nav>
  );
};

export default Navbar;
