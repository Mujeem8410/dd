import "../components/common.css";
import Navbar from "./Navbar";
import { Link } from "react-router-dom";



const Home = () => {
  return (
    <>
    <Navbar/>
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <h1 className="text-6xl font-bold mb-4 text-red-600">Welcome to DocMeet 👩‍⚕️👨‍⚕️</h1>
      <p className="mb-6 text-gray-700 text-lg text-center text-3xl">Book Appointments with ease.</p>
      <div className="space-x-4">
        <Link to="/login">
          <button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition  text-2xl">
            Login
          </button>
        </Link>
        <Link to="/register">
          <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-2xl">
            Register
          </button>
        </Link>
      </div>
    </div>
    </>
  );
};

export default Home;
