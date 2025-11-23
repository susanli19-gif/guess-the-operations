import { NextRequest, NextResponse } from "next/server";

interface Score {
  id: number;
  username: string;
  score: number;
}

interface RankedUser {
  username: string;
  score: number;
  rank: number;
}

// Helper function to calculate rankings
function calculateRankings(scores: Score[]): RankedUser[] {
  // Sort scores in descending order (highest first)
  const sortedScores = scores.sort((a, b) => b.score - a.score);
  
  // Assign ranks (handling ties)
  const rankedUsers: RankedUser[] = [];
  let currentRank = 1;
  
  for (let i = 0; i < sortedScores.length; i++) {
    // If this is not the first score and it's different from the previous score
    if (i > 0 && sortedScores[i].score !== sortedScores[i - 1].score) {
      currentRank = i + 1;
    }
    
    rankedUsers.push({
      username: sortedScores[i].username,
      score: sortedScores[i].score,
      rank: currentRank
    });
  }
  
  return rankedUsers;
}

export async function GET(request: NextRequest) {
  try {
    // Fetch all scores from JSON Server
    const scoresRes = await fetch("http://localhost:3001/scores");
    if (!scoresRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch scores from database" },
        { status: 500 }
      );
    }
    
    const scores: Score[] = await scoresRes.json();
    
    // Calculate rankings for all users
    const rankedUsers = calculateRankings(scores);
    
    // Get top 50 users
    const top50 = rankedUsers.slice(0, 50);
    
    // Get username from query params
    const searchParams = request.nextUrl.searchParams;
    const username = searchParams.get("username");
    
    if (username) {
      // Return current user's rank and top 50
      const currentUser = rankedUsers.find(user => user.username === username);
      
      if (!currentUser) {
        return NextResponse.json(
          { 
            error: "User not found in leaderboard",
            top50,
            currentUser: null
          },
          { status: 404 }
        );
      }
      
      return NextResponse.json({
        currentUser,
        top50,
        totalUsers: rankedUsers.length
      });
    } else {
      // Return just top 50
      return NextResponse.json({
        top50,
        totalUsers: rankedUsers.length
      });
    }
  } catch (err) {
    console.error("Scores API error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username: newUsername, score } = body;
    
    if (!newUsername || score === undefined) {
      return NextResponse.json(
        { error: "Username and score are required" },
        { status: 400 }
      );
    }
    
    // Fetch all scores from JSON Server
    const scoresRes = await fetch("http://localhost:3001/scores");
    if (!scoresRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch scores from database" },
        { status: 500 }
      );
    }
    
    const scores: Score[] = await scoresRes.json();
    
    // Check if user already has a score
    const existingScoreIndex = scores.findIndex(s => s.username === newUsername);
    
    if (existingScoreIndex !== -1) {
      // Update existing score
      const updateRes = await fetch(`http://localhost:3001/scores/${scores[existingScoreIndex].id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, score }),
      });
      
      if (!updateRes.ok) {
        return NextResponse.json(
          { error: "Failed to update score" },
          { status: 500 }
        );
      }
    } else {
      // Add new score
      const addRes = await fetch("http://localhost:3001/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUsername, score }),
      });
      
      if (!addRes.ok) {
        return NextResponse.json(
          { error: "Failed to add score" },
          { status: 500 }
        );
      }
    }
    
    // Return updated rankings
    const updatedScoresRes = await fetch("http://localhost:3001/scores");
    const updatedScores: Score[] = await updatedScoresRes.json();
    const updatedRankings = calculateRankings(updatedScores);
    const updatedTop50 = updatedRankings.slice(0, 50);
    const updatedCurrentUser = updatedRankings.find(user => user.username === newUsername);
    
    return NextResponse.json({
      message: "Score updated successfully",
      currentUser: updatedCurrentUser,
      top50: updatedTop50,
      totalUsers: updatedRankings.length
    });
  } catch (err) {
    console.error("Scores API error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

