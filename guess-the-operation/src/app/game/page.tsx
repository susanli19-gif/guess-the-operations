"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function GamePage() {
  const router = useRouter();
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    setFadeIn(true);
  }, []);

  const handleStart = () => {
    router.push("/game");
  };

  return (
    <main
      className={`flex flex-col items-center justify-center min-h-screen transition-opacity duration-1000 ${
        fadeIn ? "opacity-100" : "opacity-0"
      }`}
      style={{
        background: "linear-gradient(135deg, #ffb347, #ffcc33)",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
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
