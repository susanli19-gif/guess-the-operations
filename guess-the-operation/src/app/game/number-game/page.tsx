"use client";
import { DragEvent, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaTrophy, FaClock, FaPlay, FaRedo, FaCheckCircle, FaTimesCircle } from "react-icons/fa";

// Helper to generate a random integer between min and max
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Calculate score gain based on difficulty and time taken
function calculateScoreGain(difficultyScore: number, timeTaken: number): number {
  // Base score from difficulty, bonus for speed (faster = more points)
  const timeBonus = Math.max(0, 10 - Math.floor(timeTaken / 2));
  return difficultyScore + timeBonus;
}

// Generate a problem for a given level
function generateLevel(level: number) {
  // Level progression: 1-2: 2 numbers, 3-8: 3 numbers, 9+: 4 numbers
  let numCount: number;
  if (level <= 2) {
    numCount = 2;
  } else if (level <= 8) {
    numCount = 3;
  } else {
    numCount = 4;
  }
  
  const ops = ["+", "-", "*", "/"];

  // Try random combinations until we find a valid equation
  for (let attempt = 0; attempt < 500; attempt++) {
    // Generate random numbers (0-9)
    const vars = Array.from({ length: numCount }, () => randInt(0, 9));
    // Generate random operations
    const chosenOps = Array.from({ length: numCount - 1 }, () => ops[randInt(0, 3)]);
    
    // Build expression
    const expr = vars.map((n, i) => (i < chosenOps.length ? n + chosenOps[i] : n)).join("");
    
    try {
      const res = eval(expr);
      if (Number.isFinite(res) && Math.round(res) === res && res >= 0 && res <= 100) {
        // Hide ALL numbers - players guess all of them
        const hiddenIndices = Array.from({ length: numCount }, (_, i) => i);
        
        // Difficulty score increases with level
        const difficultyScore = level * 10;
        
        return { 
          vars, 
          ops: chosenOps, 
          target: res, 
          hiddenIndices,
          difficultyScore 
        };
      }
    } catch {}
  }

  // fallback in rare case we didn't find a good combo
  return { 
    vars: [5, 3], 
    ops: ["+"], 
    target: 8, 
    hiddenIndices: [0, 1],
    difficultyScore: level * 10 
  };
}

export default function NumberGamePage() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const [level, setLevel] = useState(1);
  const [problem, setProblem] = useState(() => generateLevel(1));
  const [selectedNums, setSelectedNums] = useState<(number | null)[]>(
    Array(problem.hiddenIndices.length).fill(null)
  );
  const [message, setMessage] = useState("");
  const [score, setScore] = useState(0);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [isSavingScore, setIsSavingScore] = useState(false);
  const [lastTimeLeft, setLastTimeLeft] = useState(180);
  const hasSavedScore = useRef(false);

  // Generate available numbers (0-9) for dragging
  const availableNumbers = Array.from({ length: 10 }, (_, i) => i);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  // Update selectedNums when problem changes
  useEffect(() => {
    setSelectedNums(Array(problem.hiddenIndices.length).fill(null));
  }, [problem]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, "0");

  // Drag handlers
  const handleDragStart = (e: DragEvent<HTMLDivElement>, num: number) => {
    e.dataTransfer.setData("num", num.toString());
  };

  const handleDrop = (index: number) => (e: { preventDefault: () => void; dataTransfer: { getData: (arg0: string) => any; }; }) => {
    e.preventDefault();
    const num = parseInt(e.dataTransfer.getData("num"));
    const updated = [...selectedNums];
    updated[index] = num;
    setSelectedNums(updated);
  };

  const handleDragOver = (e: { preventDefault: () => any; }) => e.preventDefault();

  const handleClear = (index: number) => {
    const updated = [...selectedNums];
    updated[index] = null;
    setSelectedNums(updated);
  };

  const handleSubmit = () => {
    if (selectedNums.length !== problem.hiddenIndices.length || selectedNums.some(n => n === null)) {
      setMessage("Please fill in all numbers ❗");
      return;
    }

    // Reconstruct the equation with selected numbers
    const reconstructedVars = [...problem.vars];
    let selectedIndex = 0;
    problem.hiddenIndices.forEach((hiddenIdx) => {
      reconstructedVars[hiddenIdx] = selectedNums[selectedIndex]!;
      selectedIndex++;
    });

    // Build expression
    let expr = reconstructedVars.map((n: number, i: number) => 
      (i < problem.ops.length ? n + problem.ops[i] : n)
    ).join("");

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
        setSelectedNums(Array(nextProblem.hiddenIndices.length).fill(null));
        setLastTimeLeft(timeLeft);
        setMessage("");
      }, 1000);
    } else {
      setMessage("❌ Incorrect");
      setTimeout(() => {
        setMessage("");
      }, 2000);
    }
  };

  const handleRestart = () => {
    setLevel(1);
    setProblem(generateLevel(1));
    setSelectedNums(Array(generateLevel(1).hiddenIndices.length).fill(null));
    setScore(0);
    setMessage("");
    setTimeLeft(180);
    setLastTimeLeft(180);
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
          background: "#ffcc33",
        }}
      >
        
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-12 shadow-2xl border-4 border-white/50 max-w-lg w-full mx-4 text-center">
          <div className="text-6xl mb-6 animate-bounce">⏰</div>
          <h1 className="text-5xl font-extrabold mb-6 bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
            Time's Up!
          </h1>
          <div className="mb-6">
            <p className="text-3xl font-bold text-gray-800 mb-2">Your Score</p>
            <p className="text-5xl font-extrabold bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
              {score}
            </p>
          </div>
          
          {isSavingScore ? (
            <div className="mb-6">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mb-2"></div>
              <p className="text-lg text-gray-600 font-semibold">Saving your score...</p>
            </div>
          ) : userRank !== null ? (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl border-2 border-yellow-400">
              <FaTrophy className="text-yellow-600 text-3xl mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">
                Your Rank: <span className="text-orange-600">#{userRank}</span>
              </p>
            </div>
          ) : null}
          
          <div className="flex gap-4 justify-center mt-6">
            <button
              onClick={handleRestart}
              className="px-6 py-3 bg-white text-orange-600 font-bold rounded-full hover:bg-gray-100 hover:scale-105 transition-all shadow-lg border-2 border-orange-300 flex items-center gap-2"
            >
              <FaRedo /> Play Again
            </button>
            <button
              onClick={() => router.push("/leaderboard")}
              className="px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-500 text-white font-bold rounded-full hover:scale-105 transition-all shadow-lg flex items-center gap-2"
            >
              <FaTrophy /> View Leaderboard
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Build the display array (numbers and operations)
  const displayItems: Array<{ type: 'num' | 'op'; value: number | string; isHidden: boolean; hiddenIndex?: number }> = [];
  let hiddenCounter = 0;
  
  problem.vars.forEach((num, i) => {
    if (problem.hiddenIndices.includes(i)) {
      displayItems.push({ type: 'num', value: num, isHidden: true, hiddenIndex: hiddenCounter });
      hiddenCounter++;
    } else {
      displayItems.push({ type: 'num', value: num, isHidden: false });
    }
    
    if (i < problem.ops.length) {
      displayItems.push({ type: 'op', value: problem.ops[i], isHidden: false });
    }
  });

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen text-white font-poppins px-4"
      style={{
        background: "#ffcc33",
      }}
    >
      <style jsx>{`
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 255, 255, 0.5); }
          50% { box-shadow: 0 0 40px rgba(255, 255, 255, 0.8); }
        }
      `}</style>

      {/* Stats Bar and End Game */}
      <div className="absolute top-6 left-0 right-0 flex justify-between items-start">
        <button
          className="ml-4 px-6 py-2 font-bold text-orange-700 bg-white/90 rounded-full border-2 border-orange-400 shadow hover:bg-orange-100 transition-all"
          onClick={() => router.push('/game')}
        >
          End Game
        </button>
        <div className="bg-white/95 backdrop-blur-md rounded-2xl px-8 py-4 shadow-2xl border-4 border-white/50 flex gap-8 items-center">
          <div className="text-center">
            <div className="text-sm text-gray-600 font-semibold mb-1">Level</div>
              <div className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
              {level - 1}
            </div>
          </div>
          <div className="w-px h-12 bg-gray-300"></div>
          <div className="text-center">
            <div className="text-sm text-gray-600 font-semibold mb-1">Score</div>
            <div className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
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
          <div className="flex items-center justify-center gap-4 text-6xl md:text-7xl font-bold flex-wrap">
            {displayItems.map((item, idx) => {
              if (item.type === 'op') {
                return (
                  <span key={idx} className="text-orange-600">
                    {item.value === '*' ? '×' : item.value === '/' ? '÷' : item.value}
                  </span>
                );
              } else if (item.isHidden) {
                const hiddenIdx = item.hiddenIndex!;
                return (
                  <div
                    key={idx}
                    className={`w-24 h-24 rounded-2xl flex items-center justify-center text-4xl font-bold transition-all shadow-lg relative ${
                      selectedNums[hiddenIdx] !== null
                        ? "bg-gradient-to-r from-orange-600 to-yellow-500 text-white"
                        : "border-4 border-dashed border-orange-400 bg-orange-50 hover:bg-orange-100 text-gray-400"
                    }`}
                    onDrop={handleDrop(hiddenIdx)}
                    onDragOver={handleDragOver}
                    style={{ animation: selectedNums[hiddenIdx] !== null ? "pulse-glow 1s ease-in-out" : "none" }}
                  >
                    {selectedNums[hiddenIdx] !== null ? (
                      <>
                        {selectedNums[hiddenIdx]}
                        <button
                          onClick={() => handleClear(hiddenIdx)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      "?"
                    )}
                  </div>
                );
              } else {
                return (
                  <span key={idx} className="text-gray-800">
                    {item.value}
                  </span>
                );
              }
            })}
            <span className="text-gray-800 mx-2">=</span>
            <span className="text-orange-600">{problem.target}</span>
          </div>
        </div>
      </div>

      {/* Number choices */}
      <div className="flex gap-4 mb-8 flex-wrap justify-center max-w-2xl">
        {availableNumbers.map((num) => (
          <div
            key={num}
            draggable
            onDragStart={(e) => handleDragStart(e, num)}
            className="bg-gradient-to-r from-orange-600 to-yellow-500 px-6 py-3 text-3xl font-bold rounded-2xl cursor-move hover:scale-110 hover:shadow-2xl active:scale-95 transition-all shadow-lg min-w-[60px] text-center"
          >
            {num}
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
