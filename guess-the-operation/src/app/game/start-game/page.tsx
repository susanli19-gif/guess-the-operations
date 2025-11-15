"use client";
import { DragEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { generateLevel } from "@/lib/problemService";
import { calculateScoreGain } from "@/lib/scoreService";

export default function GamePage() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [level, setLevel] = useState(1);
  const [problem, setProblem] = useState(() => generateLevel(1));
  const [selectedOps, setSelectedOps] = useState<string[]>(
    Array(problem.vars.length - 1).fill("")
  );
  const [message, setMessage] = useState("");
  const [score, setScore] = useState(0);
  const [lastTimeLeft, setLastTimeLeft] = useState(timeLeft);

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
    if (selectedOps.length !== problem.vars.length - 1 || selectedOps.includes("")) {
        setMessage("Please fill in all operations ❗");
        return;
      }

    let expr = problem.vars.map((n, i) => (i < selectedOps.length ? n + selectedOps[i] : n)).join("");

    expr = expr
      .replace(/×|x/g, "*")
      .replace(/÷/g, "/");

    let userResult;
    try {
      userResult = eval(expr);
    } catch {
      setMessage("Invalid expression ❌");
      return;
    }

    if (userResult === problem.target) {
      const timeTaken = lastTimeLeft - timeLeft;

      const gained = calculateScoreGain(problem.difficultyScore, timeTaken);

      setMessage(`✅ Correct! +${gained} pts`);
      setScore(s => s + gained);

      setTimeout(() => {
        const nextLevel = level + 1;
        const nextProblem = generateLevel(nextLevel);

        setLevel(nextLevel);
        setProblem(nextProblem);
        setSelectedOps([]);
        setLastTimeLeft(timeLeft);
        setMessage("");
      }, 1000);
    }
  };

  const handleRestart = () => {
    setLevel(2);
    setProblem(generateLevel(2));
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
        {problem.vars.map((num, i) => (
          <div key={i} className="flex items-center gap-3">
            <span>{num}</span>
            {i < problem.vars.length - 1 && (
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
        <span>= {problem.target}</span>
      </div>

      {/* Operation choices */}
      <div className="flex gap-6 mb-8">
        {["+", "-", "x", "÷"].map((op) => (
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
