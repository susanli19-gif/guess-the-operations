"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaUser, FaLock, FaUserPlus, FaStar } from "react-icons/fa";

export default function CreateAccountPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(true);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password.");
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      localStorage.setItem("user", username);
      router.push("/game");
    } catch {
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
      `}</style>

      <div className="w-full max-w-md px-4">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white drop-shadow-2xl mb-4 flex items-center justify-center gap-3">
            <FaUserPlus className="text-yellow-300 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 via-white to-yellow-200">
              Join The Game
            </span>
            <FaStar className="text-yellow-300 animate-spin" style={{ animationDuration: "3s" }} />
          </h1>
          <p className="text-white/90 text-lg font-semibold">Create your account and start competing!</p>
        </div>

        {/* Register Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-white/50 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FaUserPlus className="text-purple-600 text-3xl" />
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Create Account
            </h2>
          </div>
          
          <p className="text-gray-600 mb-8 font-medium">
            Enter your details to create a new account and start playing!
          </p>
          
          <form onSubmit={handleRegister} className="flex flex-col items-center w-full">
            <div className="relative w-full mb-4">
              <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-300 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-300 transition-all bg-white/90"
              />
            </div>
            
            <div className="relative w-full mb-4">
              <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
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
              <FaUserPlus /> REGISTER
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
