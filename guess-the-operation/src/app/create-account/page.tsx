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
        background: "linear-gradient(135deg, #ffb347 0%, #ffcc33 50%, #ffd700 100%)",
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
          <h1 className="text-5xl md:text-6xl font-extrabold text-orange-900 drop-shadow-2xl mb-4 flex items-center justify-center gap-3" style={{ fontFamily: "var(--font-fredoka), sans-serif" }}>
            <FaUserPlus className="text-orange-800 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-900 via-orange-800 to-orange-900">
              Join The Game
            </span>
            <FaStar className="text-orange-800 animate-spin" style={{ animationDuration: "3s" }} />
          </h1>
          <p className="text-orange-900 text-lg font-semibold drop-shadow-lg">Create your account and start competing!</p>
        </div>

        {/* Register Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-white/50 transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FaUserPlus className="text-orange-600 text-3xl" />
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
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
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-300 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-300 transition-all bg-white/90"
              />
            </div>
            
            <div className="relative w-full mb-4">
              <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-300 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-300 transition-all bg-white/90"
              />
            </div>
            
            {error && (
              <div className="w-full mb-4 p-3 bg-red-100 border-2 border-red-400 rounded-xl text-red-700 font-semibold">
                {error}
              </div>
            )}
            
            <button
              type="submit"
              className="w-full px-6 py-4 text-lg font-bold text-white bg-gradient-to-r from-orange-600 to-yellow-500 rounded-full shadow-lg transform hover:scale-105 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              <FaUserPlus /> REGISTER
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
