"use client";
import { DragEvent, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaTrophy, FaClock, FaPlay, FaRedo, FaCheckCircle, FaTimesCircle } from "react-icons/fa";

// Helper to generate a random integer between min and max
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Try to generate a solvable expression
function generateProblem(numCount: number) {
  const nums = Array.from({ length: numCount }, () => randInt(1, 9));
  const ops = ["+", "-", "*", "/"];

  // Try random ops until one produces an integer result between 0–100
  for (let attempt = 0; attempt < 500; attempt++) {
    const chosenOps = Array.from({ length: numCount - 1 }, () => ops[randInt(0, 3)]);
    const expr = nums.map((n, i) => (i < chosenOps.length ? n + chosenOps[i] : n)).join("");
    try {
      const res = eval(expr);
      if (Number.isFinite(res) && Math.round(res) === res && res >= 0 && res <= 100) {
        return { nums, result: res };
      }
    } catch {}
  }

  // fallback in rare case we didn't find a good combo
  return { nums: [2, 3], result: 6 };
}

export default function GamePage() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [level, setLevel] = useState(2); // starts with 2 numbers (1 operation)
  const [problem, setProblem] = useState(() => generateProblem(2));
  const [selectedOps, setSelectedOps] = useState<string[]>(
    Array(problem.nums.length - 1).fill("")
  );
  const [message, setMessage] = useState("");
  const [score, setScore] = useState(0);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const hasSavedScore = useRef(false);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, "0");

  // Drag handlers
  const handleDragStart = (e: DragEvent<HTMLDivElement>, op: string) => {
    e.dataTransfer.setData("op", op);
  };

  const handleDrop = (index: number) => (e: { preventDefault: () => void; dataTransfer: { getData: (arg0: string) => any; }; }) => {
    e.preventDefault();
    const op = e.dataTransfer.getData("op");
    const updated = [...selectedOps];
    updated[index] = op;
    setSelectedOps(updated);
  };

  const handleDragOver = (e: { preventDefault: () => any; }) => e.preventDefault();

  const handleSubmit = () => {
    if (selectedOps.length !== problem.nums.length - 1 || selectedOps.includes("")) {
        setMessage("Please fill in all operations ❗");
        return;
      }

    const expr = problem.nums.map((n, i) => (i < selectedOps.length ? n + selectedOps[i] : n)).join("");
    let userResult;
    try {
      userResult = eval(expr);
    } catch {
      setMessage("Invalid expression ❌");
      return;
    }

    if (userResult === problem.result) {
      setMessage("✅ Correct!");
      setScore((s) => s + 1);
      setTimeout(() => {
        const nextLevel = level + 1;
        setLevel(nextLevel);
        setProblem(generateProblem(nextLevel));
        setSelectedOps([]);
        setMessage("");
      }, 1000);
    } else {
      setMessage("❌ Incorrect");
    }
  };

  const handleRestart = () => {
    setLevel(2);
    setProblem(generateProblem(2));
    setSelectedOps([]);
    setScore(0);
    setMessage("");
    setTimeLeft(180);
    setUserRank(null);
    hasSavedScore.current = false;
  };

  // Save score and fetch rank when time is up
  useEffect(() => {
    if (timeLeft <= 0 && score > 0 && !hasSavedScore.current) {
      hasSavedScore.current = true;
      const saveScoreAndGetRank = async () => {
        const username = localStorage.getItem("user");
        if (!username) return;

        try {
          setIsSavingScore(true);
          // Save/update the score
          const saveResponse = await fetch("/api/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, score }),
          });

          if (saveResponse.ok) {
            // Fetch the user's rank
            const rankResponse = await fetch(`/api/scores?username=${encodeURIComponent(username)}`);
            if (rankResponse.ok) {
              const data = await rankResponse.json();
              if (data.currentUser) {
                setUserRank(data.currentUser.rank);
              }
            }
          }
        } catch (err) {
          console.error("Error saving score:", err);
        } finally {
          setIsSavingScore(false);
        }
      };

      saveScoreAndGetRank();
    }
  }, [timeLeft, score]);

  if (timeLeft <= 0) {
    return (
      <main
        className="flex flex-col items-center justify-center min-h-screen text-white font-poppins"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%)",
          backgroundSize: "400% 400%",
          animation: "gradient 15s ease infinite",
        }}
      >
        <style jsx>{`
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}</style>
        
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-12 shadow-2xl border-4 border-white/50 max-w-lg w-full mx-4 text-center">
          <div className="text-6xl mb-6 animate-bounce">⏰</div>
          <h1 className="text-5xl font-extrabold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Time's Up!
          </h1>
          <div className="mb-6">
            <p className="text-3xl font-bold text-gray-800 mb-2">Your Score</p>
            <p className="text-5xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {score}
            </p>
          </div>
          
          {isSavingScore ? (
            <div className="mb-6">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600 mb-2"></div>
              <p className="text-lg text-gray-600 font-semibold">Saving your score...</p>
            </div>
          ) : userRank !== null ? (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl border-2 border-yellow-400">
              <FaTrophy className="text-yellow-600 text-3xl mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                Your Rank: <span className="text-purple-600">#{userRank}</span>
              </p>
            </div>
          ) : null}
          
          <div className="flex gap-4 justify-center mt-6">
            <button
              onClick={handleRestart}
              className="px-6 py-3 bg-white text-purple-600 font-bold rounded-full hover:bg-gray-100 hover:scale-105 transition-all shadow-lg border-2 border-purple-300 flex items-center gap-2"
            >
              <FaRedo /> Play Again
            </button>
            <button
              onClick={() => router.push("/leaderboard")}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full hover:scale-105 transition-all shadow-lg flex items-center gap-2"
            >
              <FaTrophy /> View Leaderboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen text-white font-poppins px-4"
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%)",
        backgroundSize: "400% 400%",
        animation: "gradient 15s ease infinite",
      }}
    >
      <style jsx>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 255, 255, 0.5); }
          50% { box-shadow: 0 0 40px rgba(255, 255, 255, 0.8); }
        }
      `}</style>

      {/* Stats Bar */}
      <div className="absolute top-6 left-0 right-0 flex justify-center">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl px-8 py-4 shadow-2xl border-4 border-white/50 flex gap-8 items-center">
          <div className="text-center">
            <div className="text-sm text-gray-600 font-semibold mb-1">Level</div>
            <div className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {level - 1}
            </div>
          </div>
          <div className="w-px h-12 bg-gray-300"></div>
          <div className="text-center">
            <div className="text-sm text-gray-600 font-semibold mb-1">Score</div>
            <div className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {score}
            </div>
          </div>
          <div className="w-px h-12 bg-gray-300"></div>
          <div className="text-center flex items-center gap-2">
            <FaClock className="text-orange-500" />
            <div>
              <div className="text-sm text-gray-600 font-semibold mb-1">Time</div>
              <div className={`text-2xl font-extrabold ${timeLeft < 30 ? "text-red-600 animate-pulse" : "text-gray-800"}`}>
                {minutes}:{seconds}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Problem display */}
      <div className="mt-32 mb-8">
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 shadow-2xl border-4 border-white/50">
          <div className="flex items-center justify-center gap-4 text-6xl md:text-7xl font-bold">
            {problem.nums.map((num, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-gray-800">{num}</span>
                {i < problem.nums.length - 1 && (
                  <div
                    className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-bold transition-all shadow-lg ${
                      selectedOps[i]
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                        : "border-4 border-dashed border-purple-400 bg-purple-50 hover:bg-purple-100 text-gray-400"
                    }`}
                    onDrop={handleDrop(i)}
                    onDragOver={handleDragOver}
                    style={{ animation: selectedOps[i] ? "pulse-glow 1s ease-in-out" : "none" }}
                  >
                    {selectedOps[i] || "?"}
                  </div>
                )}
              </div>
            ))}
            <span className="text-gray-800 mx-2">=</span>
            <span className="text-purple-600">{problem.result}</span>
          </div>
        </div>
      </div>

      {/* Operation choices */}
      <div className="flex gap-4 mb-8 flex-wrap justify-center">
        {["+", "-", "*", "/"].map((op) => (
          <div
            key={op}
            draggable
            onDragStart={(e) => handleDragStart(e, op)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-4 text-4xl font-bold rounded-2xl cursor-move hover:scale-110 hover:shadow-2xl active:scale-95 transition-all shadow-lg"
          >
            {op}
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="px-12 py-5 text-2xl font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600 rounded-full shadow-2xl hover:scale-110 hover:shadow-3xl transition-all duration-200 flex items-center gap-3"
      >
        <FaCheckCircle /> Submit
      </button>

      {message && (
        <div
          className={`mt-6 px-8 py-4 rounded-2xl shadow-xl text-2xl font-bold ${
            message.includes("Correct") 
              ? "bg-green-100 text-green-700 border-4 border-green-400" 
              : "bg-red-100 text-red-700 border-4 border-red-400"
          } flex items-center gap-3 animate-bounce`}
        >
          {message.includes("Correct") ? (
            <FaCheckCircle className="text-green-600" />
          ) : (
            <FaTimesCircle className="text-red-600" />
          )}
          {message}
        </div>
      )}
    </main>
  );
}
