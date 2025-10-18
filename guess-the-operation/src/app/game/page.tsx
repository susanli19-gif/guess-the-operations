"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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

  const handleStart = () => {
    router.push("/game/start-game");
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
        background: "linear-gradient(135deg, #ffb347, #ffcc33)",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* 🔸 Top-right user info */}
      {user && (
        <div className="absolute top-6 right-8 text-white text-sm md:text-base flex items-center gap-3 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full shadow">
          <span className="font-semibold">👋 {user}</span>
          <button
            onClick={handleLogout}
            className="text-white/90 hover:text-white font-medium"
          >
            Logout
          </button>
        </div>
      )}

      {/* 🔸 Center content */}
      <div className="text-center">
        <h1 className="text-7xl font-extrabold text-white drop-shadow-md mb-4">
          Welcome To Guess The Operations!
        </h1>
        <p className="text-lg text-white/90 mb-10">
          Click the <span className="font-semibold">“Start”</span> button to begin your math adventure!
        </p>
        <button
          onClick={handleStart}
          className="px-10 py-4 text-lg font-bold text-white bg-orange-600 hover:bg-orange-700 active:bg-orange-800 rounded-full shadow-lg transform hover:scale-105 transition-transform duration-200"
        >
          START
        </button>
      </div>
    </main>
  );
}
