"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaUser, FaLock, FaSignInAlt, FaUserPlus, FaGamepad, FaStar } from "react-icons/fa";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password.");
      return;
    }
  
    try {
      // Fetch all users from JSON Server
      const res = await fetch("http://localhost:3001/users");
      if (!res.ok) {
        setError("Failed to fetch users from database.");
        return;
      }
      const users = await res.json();
  
      // Check if username and password match
      const user = users.find(
        (u: { username: string; password: string }) =>
          u.username === username && u.password === password
      );
  
      if (!user) {
        setError("Invalid username or password.");
        return;
      }
  
      // Successful login
      localStorage.setItem("user", username);
      router.push("/game");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    }
  };

  return (
    <main
      className={`relative flex flex-col items-center justify-center min-h-screen text-center transition-opacity duration-1000 ${
        fadeIn ? "opacity-100" : "opacity-0"
      }`}
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%)",
        backgroundSize: "400% 400%",
        animation: "gradient 15s ease infinite",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>

      <div className="w-full max-w-md px-4">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white drop-shadow-2xl mb-4 flex items-center justify-center gap-3">
            <FaGamepad className="text-yellow-300 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 via-white to-yellow-200">
              Guess The Operations
            </span>
            <FaStar className="text-yellow-300 animate-spin" style={{ animationDuration: "3s" }} />
          </h1>
          <p className="text-white/90 text-lg font-semibold">Welcome back! Ready to play?</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-white/50 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FaSignInAlt className="text-purple-600 text-3xl" />
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Login
            </h2>
          </div>
          
          <p className="text-gray-600 mb-8 font-medium">
            Log in to start playing and compete on the leaderboard!
          </p>
  
          <form onSubmit={handleLogin} className="flex flex-col items-center w-full">
            <div className="relative w-full mb-4">
              <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-300 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300 transition-all bg-white/90"
              />
            </div>
            
            <div className="relative w-full mb-4">
              <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-300 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300 transition-all bg-white/90"
              />
            </div>
  
            {error && (
              <div className="w-full mb-4 p-3 bg-red-100 border-2 border-red-400 rounded-xl text-red-700 font-semibold">
                {error}
              </div>
            )}
  
            <button
              type="submit"
              className="w-full px-6 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-full shadow-lg transform hover:scale-105 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              <FaSignInAlt /> LOGIN
            </button>
  
            <div className="mt-6 space-y-3 w-full">
              <p className="text-gray-700 text-sm font-medium">
                New user?{" "}
                <a
                  href="/create-account"
                  className="text-purple-600 font-bold hover:text-pink-600 hover:underline transition-colors"
                >
                  Create an account here
                </a>
              </p>
              <div className="flex items-center justify-center">
                <a
                  href="/game"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                >
                  <FaGamepad /> Play a quick game
                </a>
              </div>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
