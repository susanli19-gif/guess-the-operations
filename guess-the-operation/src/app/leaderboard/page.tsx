"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaTrophy, FaMedal, FaAward, FaArrowLeft, FaCrown, FaStar } from "react-icons/fa";

interface RankedUser {
  username: string;
  score: number;
  rank: number;
}

export default function LeaderboardPage() {
  const router = useRouter();
  const [fadeIn, setFadeIn] = useState(false);
  const [top50, setTop50] = useState<RankedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFadeIn(true);
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/scores");
      if (!response.ok) {
        throw new Error("Failed to fetch leaderboard");
      }
      const data = await response.json();
      setTop50(data.top50 || []);
      setError(null);
    } catch (err) {
      setError("Failed to load leaderboard. Please try again later.");
      console.error("Error fetching leaderboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const getTrophyIcon = (rank: number) => {
    if (rank === 1) return <FaTrophy className="text-yellow-500 text-3xl animate-bounce" />;
    if (rank === 2) return <FaMedal className="text-gray-400 text-3xl" />;
    if (rank === 3) return <FaAward className="text-orange-500 text-3xl" />;
    return null;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-400 shadow-lg";
    if (rank === 2) return "bg-gradient-to-r from-gray-50 to-gray-100 border-gray-400 shadow-md";
    if (rank === 3) return "bg-gradient-to-r from-orange-50 to-orange-100 border-orange-400 shadow-md";
    return "bg-white border-gray-200 hover:bg-gradient-to-r hover:from-gray-50 hover:to-white";
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return null;
  };

  const handleBack = () => {
    router.push("/game");
  };

  const topThree = top50.slice(0, 3);
  const restOfPlayers = top50.slice(3);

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
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .shimmer {
          position: relative;
          overflow: hidden;
        }
        .shimmer::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shimmer 2s infinite;
        }
      `}</style>

      {/* Back button */}
      <button
        onClick={handleBack}
        className="absolute top-6 left-8 z-10 text-orange-900 text-sm md:text-base flex items-center gap-2 bg-white/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-lg hover:bg-white hover:scale-105 transition-all duration-200 border-2 border-orange-800/30"
      >
        <FaArrowLeft /> Back to Game
      </button>

      {/* Leaderboard content */}
      <div className="w-full max-w-5xl px-4 py-8">
        {/* Animated Title */}
        <div className="text-center mb-8">
          <h1 className="text-6xl md:text-7xl font-extrabold text-orange-900 drop-shadow-2xl mb-4 flex items-center justify-center gap-4">
            <FaTrophy className="text-orange-800 animate-pulse" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-900 via-orange-800 to-orange-900 animate-pulse">
              Leaderboard
            </span>
            <FaTrophy className="text-orange-800 animate-pulse" />
          </h1>
          <p className="text-xl text-orange-900 mb-2 font-semibold drop-shadow-lg">
            Top 50 Players
          </p>
          <div className="flex items-center justify-center gap-2 text-orange-800">
            <FaStar className="animate-spin" style={{ animationDuration: "3s" }} />
            <span className="text-sm font-medium">Compete for the top spot!</span>
            <FaStar className="animate-spin" style={{ animationDuration: "3s" }} />
          </div>
        </div>

        {loading && (
          <div className="text-center text-orange-900 text-2xl py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-800 mb-4"></div>
            <p>Loading leaderboard...</p>
          </div>
        )}

        {error && (
          <div className="text-center text-red-100 text-lg py-12 bg-red-500/30 backdrop-blur-sm rounded-2xl border-2 border-red-400 shadow-xl">
            {error}
          </div>
        )}

        {!loading && !error && top50.length > 0 && (
          <>
            {/* Top 3 Podium */}
            {topThree.length > 0 && (
              <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 2nd Place */}
                {topThree[1] && (
                  <div className="order-2 md:order-1 transform hover:scale-105 transition-all duration-300">
                    <div className="bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl p-6 shadow-2xl border-4 border-gray-400 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-gray-400/20 rounded-bl-full"></div>
                      <div className="text-center relative z-10">
                        <div className="text-5xl mb-2">🥈</div>
                        <FaMedal className="text-gray-500 text-4xl mx-auto mb-3" />
                        <div className="text-2xl font-bold text-gray-700 mb-1">#{topThree[1].rank}</div>
                        <div className="text-lg font-semibold text-gray-800 mb-2 truncate">{topThree[1].username}</div>
                        <div className="text-3xl font-extrabold text-gray-900">{topThree[1].score.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 1st Place */}
                {topThree[0] && (
                  <div className="order-1 md:order-2 transform hover:scale-110 transition-all duration-300">
                    <div className="bg-gradient-to-br from-yellow-200 via-yellow-300 to-yellow-400 rounded-2xl p-8 shadow-2xl border-4 border-yellow-500 relative overflow-hidden shimmer">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-400/30 rounded-bl-full"></div>
                      <div className="absolute -top-2 -right-2">
                        <FaCrown className="text-yellow-600 text-3xl animate-pulse" />
                      </div>
                      <div className="text-center relative z-10">
                        <div className="text-6xl mb-3 animate-bounce">🥇</div>
                        <FaTrophy className="text-yellow-600 text-5xl mx-auto mb-4 animate-pulse" />
                        <div className="text-3xl font-bold text-yellow-900 mb-2">#{topThree[0].rank}</div>
                        <div className="text-xl font-bold text-yellow-900 mb-3 truncate">{topThree[0].username}</div>
                        <div className="text-4xl font-extrabold text-yellow-900">{topThree[0].score.toLocaleString()}</div>
                        <div className="mt-3 text-sm text-yellow-800 font-semibold">CHAMPION</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {topThree[2] && (
                  <div className="order-3 transform hover:scale-105 transition-all duration-300">
                    <div className="bg-gradient-to-br from-orange-200 to-orange-300 rounded-2xl p-6 shadow-2xl border-4 border-orange-400 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-orange-400/20 rounded-bl-full"></div>
                      <div className="text-center relative z-10">
                        <div className="text-5xl mb-2">🥉</div>
                        <FaAward className="text-orange-500 text-4xl mx-auto mb-3" />
                        <div className="text-2xl font-bold text-orange-700 mb-1">#{topThree[2].rank}</div>
                        <div className="text-lg font-semibold text-orange-800 mb-2 truncate">{topThree[2].username}</div>
                        <div className="text-3xl font-extrabold text-orange-900">{topThree[2].score.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Rest of Leaderboard */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border-4 border-white/50">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-600 via-yellow-500 to-orange-500 px-6 py-5 text-white font-bold text-lg shadow-lg">
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-1 text-center">Rank</div>
                  <div className="col-span-7 flex items-center gap-2">
                    <FaStar className="text-yellow-300" />
                    Player
                  </div>
                  <div className="col-span-4 text-right flex items-center justify-end gap-2">
                    Score
                    <FaTrophy className="text-yellow-300" />
                  </div>
                </div>
              </div>

              {/* Leaderboard list */}
              <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
                {restOfPlayers.map((player, index) => {
                  const trophy = getTrophyIcon(player.rank);
                  const rowColor = getRankColor(player.rank);
                  
                  return (
                    <div
                      key={index + 3}
                      className={`border-b-2 ${rowColor} hover:shadow-lg transition-all duration-200 transform hover:scale-[1.02] ${
                        player.rank <= 3 ? "font-semibold" : ""
                      }`}
                      style={{
                        animationDelay: `${index * 50}ms`,
                        animation: "fadeInUp 0.5s ease-out forwards"
                      }}
                    >
                      <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center">
                        <div className="col-span-1 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {trophy ? (
                              <div className="relative">
                                {trophy}
                                <span className="absolute -top-1 -right-1 text-xs font-bold text-yellow-600">
                                  {getRankBadge(player.rank)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-600 font-bold text-lg w-8 h-8 flex items-center justify-center rounded-full bg-gray-100">
                                {player.rank}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="col-span-7 text-gray-800 font-semibold text-lg">
                          {player.username}
                        </div>
                        <div className="col-span-4 text-right">
                          <span className="text-gray-800 font-bold text-xl bg-gradient-to-r from-orange-600 to-yellow-500 bg-clip-text text-transparent">
                            {player.score.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {!loading && !error && top50.length === 0 && (
          <div className="text-center py-16 bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl">
            <FaTrophy className="text-gray-400 text-6xl mx-auto mb-4" />
            <p className="text-gray-600 text-xl font-semibold">No players yet.</p>
            <p className="text-gray-500 mt-2">Be the first to play!</p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #ffb347, #ffcc33);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #ffcc33, #ffb347);
        }
      `}</style>
    </main>
  );
}
