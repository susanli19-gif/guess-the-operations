import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
  ) {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }
  
    const { username, password } = req.body;
  
    try {
      // Fetch existing users from JSON Server
      const usersRes = await fetch("http://localhost:3001/users");
      const users = await usersRes.json();
  
      // Check if username already exists
      if (users.find((u: { username: any; }) => u.username === username)) {
        return res.status(400).json({ error: "Username already exists" });
      }
  
      // Add new user to JSON Server
      const addRes = await fetch("http://localhost:3001/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
  
      if (!addRes.ok) {
        return res.status(500).json({ error: "Failed to create user" });
      }
  
      return res.status(201).json({ message: "User registered successfully" });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Server error" });
    }
  }