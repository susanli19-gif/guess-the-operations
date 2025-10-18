"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Fredoka } from "next/font/google";

const fredoka = Fredoka({subsets:["latin"], weight:"700"});

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password.");
      return;
    }
  
    try {
      // Fetch all users from JSON Server
      const res = await fetch("http://localhost:3001/users");
      if (!res.ok) {
        setError("Failed to fetch users from database.");
        return;
      }
      const users = await res.json();
  
      // Check if username and password match
      const user = users.find(
        (u: { username: string; password: string }) =>
          u.username === username && u.password === password
      );
  
      if (!user) {
        setError("Invalid username or password.");
        return;
      }
  
      // Successful login
      localStorage.setItem("user", username);
      router.push("/game");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    }
  };

  return (
    <main
      className="flex flex-col items-center justify-center min-h-screen text-center transition-all duration-500"
      style={{
        background: "linear-gradient(135deg, #ffb347, #ffcc33)",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
    <h1
        className={`${fredoka.className} text-5xl md:text-6xl font-extrabold text-white drop-shadow-lg mb-32 animate-bounce`}
      >
        Welcome to Guess The Operations!
      </h1>
      <div className="bg-white/90 rounded-3xl p-10 shadow-xl max-w-md w-full">
        <h1 className="text-4xl font-extrabold text-orange-600 mb-6 drop-shadow-sm">
          Login
        </h1>
        <p className="text-gray-600 mb-8">
          Log in to start playing <span className="font-semibold">Guess The Operations!</span>
        </p>
  
        <form onSubmit={handleLogin} className="flex flex-col items-center w-full">
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(""); }}
            className="w-full px-4 py-3 mb-4 text-lg rounded-lg border-2 border-orange-300 focus:outline-none focus:border-orange-500 transition"
          />
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            className="w-full px-4 py-3 mb-4 text-lg rounded-lg border-2 border-orange-300 focus:outline-none focus:border-orange-500 transition"
          />
  
          {error && <p className="text-red-500 mb-4">{error}</p>}
  
          <button
            type="submit"
            className="w-full px-6 py-3 text-lg font-bold text-white bg-orange-600 hover:bg-orange-700 active:bg-orange-800 rounded-full shadow-md transform hover:scale-105 transition-transform duration-200"
          >
            LOGIN
          </button>
  
          <p className="mt-5 text-gray-700 text-sm">
            New user?{" "}
            <a
              href="/create-account"
              className="text-orange-600 font-semibold hover:underline hover:text-orange-700"
            >
              Create an account here
            </a>
            .
          </p>
          <p className="mt-5 text-gray-700 text-sm">
            <a
                href="/game"
                className="inline-block bg-orange-600 text-white px-4 py-2 rounded-full text-sm font-semibold shadow hover:bg-orange-700 active:bg-orange-800 transition"
            >
                Play a quick game
            </a>
            </p>
        </form>
      </div>
    </main>
  );
}
