"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaTrophy, FaSignOutAlt, FaPlay, FaStar, FaCrown } from "react-icons/fa";

export default function GamePage() {
  const router = useRouter();
  const [fadeIn, setFadeIn] = useState(false);
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    setFadeIn(true);
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      // Redirect to login if not signed in
      router.push("/login");
    } else {
      setUser(storedUser);
    }
  }, [router]);

  const handleOperationsStart = () => {
    router.push("/game/operation-game");
  };

  const handleNumbersStart = () => {
    router.push("/game/number-game");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <main
      className={`relative flex flex-col items-center justify-center min-h-screen transition-opacity duration-1000 ${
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
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>

      {/* Top-right user info */}
      {user && (
        <div className="absolute top-6 right-8 z-10 text-orange-900 text-sm md:text-base flex items-center gap-3 bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-lg border-2 border-orange-800/30 hover:bg-white transition-all">
          <span className="font-semibold">👋 {user}</span>
          <button
            onClick={handleLogout}
            className="text-orange-800 hover:text-orange-900 font-medium flex items-center gap-1 hover:scale-105 transition-transform"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      )}

      {/* Center content */}
      <div className="text-center px-4">
        <div className="mb-6">
          <h1 className="text-6xl md:text-7xl font-extrabold text-orange-900 drop-shadow-2xl mb-4 flex items-center justify-center gap-4" style={{ fontFamily: "var(--font-fredoka), sans-serif" }}>
            <FaTrophy className="text-orange-800 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-900 via-orange-800 to-orange-900">
              Math It!
            </span>
            <FaCrown className="text-orange-800 animate-pulse" />
          </h1>
          <p className="text-xl text-orange-900 mb-2 font-semibold drop-shadow-lg">
            Ready to test your math skills?
          </p>
          <div className="flex items-center justify-center gap-2 text-orange-800">
            <FaStar className="animate-spin" style={{ animationDuration: "3s" }} />
            <span className="text-sm font-medium">Compete for the top spot on the leaderboard!</span>
            <FaStar className="animate-spin" style={{ animationDuration: "3s" }} />
          </div>
          <p className="text-2xl md:text-3xl text-orange-900 mt-6 mb-1 font-extrabold drop-shadow-lg tracking-wide">
            GUESS THE...
          </p>
        </div>
        
        <div className="flex flex-col items-center gap-6">
          <div className="flex flex-col md:flex-row items-center justify-center gap-10">
            <button
              onClick={handleOperationsStart}
              className="w-64 px-12 py-6 text-2xl font-bold text-white bg-gradient-to-r from-orange-600 to-yellow-500 rounded-[24px] shadow-2xl transition-colors duration-150 ease-out hover:brightness-110 hover:ring-4 hover:ring-white/60 hover:shadow-3xl hover:from-yellow-500 hover:to-orange-600 hover:text-orange-900 flex flex-col items-center justify-center gap-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {["+", "-", "×", "÷"].map((op) => (
                  <span
                    key={op}
                    className="w-14 h-14 rounded-lg bg-white/85 text-orange-900 font-extrabold text-3xl leading-none flex items-center justify-center shadow-inner"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {op}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <FaPlay className="text-2xl shrink-0" />
                <span>OPERATIONS</span>
              </div>
            </button>
            <button
              onClick={handleNumbersStart}
              className="w-64 px-12 py-6 text-2xl font-bold text-white bg-gradient-to-r from-orange-600 to-yellow-500 rounded-[24px] shadow-2xl transition-colors duration-150 ease-out hover:brightness-110 hover:ring-4 hover:ring-white/60 hover:shadow-3xl hover:from-yellow-500 hover:to-orange-600 hover:text-orange-900 flex flex-col items-center justify-center gap-3"
            >
              <div className="grid grid-cols-2 gap-2">
                {["1", "2", "3", "4"].map((num) => (
                  <span
                    key={num}
                    className="w-14 h-14 rounded-lg bg-white/85 text-orange-900 font-extrabold text-3xl leading-none flex items-center justify-center shadow-inner"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {num}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <FaPlay className="text-2xl shrink-0" />
                <span>NUMBERS</span>
              </div>
            </button>
          </div>

          <button
            onClick={() => router.push("/leaderboard")}
            className="px-6 py-3 text-sm font-bold text-orange-900 bg-white/90 backdrop-blur-md rounded-full shadow-lg border-2 border-orange-800/30 hover:bg-white hover:scale-105 transition-all flex items-center gap-2"
          >
            <FaTrophy /> View Leaderboard
          </button>
        </div>
      </div>
    </main>
  );
}
