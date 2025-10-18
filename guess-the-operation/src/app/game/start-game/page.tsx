"use client";
import { DragEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

//   useEffect(() => {
//     const user = localStorage.getItem("user");
//     if (!user) {
//       // Not logged in, redirect to login page
//       router.push("/login");
//     }
//   }, [router]);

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
  };

  if (timeLeft <= 0) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 to-yellow-300 text-white font-poppins">
        <h1 className="text-5xl font-extrabold mb-6">⏰ Time’s Up!</h1>
        <p className="text-2xl mb-4">Your Score: {score}</p>
        <button
          onClick={handleRestart}
          className="px-6 py-3 bg-white text-orange-600 font-bold rounded-full hover:bg-gray-100"
        >
          Restart
        </button>
      </main>
    );
  }

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen text-white font-poppins"
      style={{
        background: "linear-gradient(135deg, #ffb347, #ffcc33)",
      }}
    >
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold mb-2">Level {level - 1}</h1>
        <p className="text-xl mb-2">Score: {score}</p>
        <p className="text-lg">
          Time Left: {minutes}:{seconds}
        </p>
      </div>

      {/* Problem display */}
      <div className="flex items-center gap-3 text-5xl mb-10">
        {problem.nums.map((num, i) => (
          <div key={i} className="flex items-center gap-3">
            <span>{num}</span>
            {i < problem.nums.length - 1 && (
              <div
                className="w-16 h-16 border-4 border-dashed border-white rounded-lg flex items-center justify-center text-3xl"
                onDrop={handleDrop(i)}
                onDragOver={handleDragOver}
              >
                {selectedOps[i] || " "}
              </div>
            )}
          </div>
        ))}
        <span>= {problem.result}</span>
      </div>

      {/* Operation choices */}
      <div className="flex gap-6 mb-8">
        {["+", "-", "*", "/"].map((op) => (
          <div
            key={op}
            draggable
            onDragStart={(e) => handleDragStart(e, op)}
            className="bg-orange-600 px-6 py-3 text-3xl font-bold rounded-xl cursor-move hover:bg-orange-700 active:bg-orange-800"
          >
            {op}
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        className="px-10 py-4 text-xl font-bold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 rounded-full shadow-lg"
      >
        Submit
      </button>

      {message && (
        <p
          className={`mt-6 text-2xl font-semibold ${
            message.includes("Correct") ? "text-green-500" : "text-red-500"
          }`}
        >
          {message}
        </p>
      )}
    </main>
  );
}
