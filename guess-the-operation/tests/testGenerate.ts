const { generateQuestion, generateLevel } = require("../src/lib/problemService");
const { calculateScoreGain } = require("../src/lib/scoreService");

//ts-node tests/testGenerate.ts
function evalWithPEMDAS(vars: number[], ops: ("+" | "-" | "*" | "/")[]) {
  const nums = [...vars];
  const opsCopy = [...ops];

  for (let i = 0; i < opsCopy.length; ) {
    const op = opsCopy[i];
    if (op === "*" || op === "/") {
      const a = nums[i];
      const b = nums[i + 1];
      let res;

      if (op === "*") {
        res = a * b;
      } else {
        res = a / b;
      }

      nums.splice(i, 2, res);
      opsCopy.splice(i, 1);
    } else {
      i++;
    }
  }

  let value = nums[0];
  for (let i = 0; i < opsCopy.length; i++) {
    const op = opsCopy[i];
    const next = nums[i + 1];
    if (op === "+") value += next;
    else if (op === "-") value -= next;
  }

  return value;
}

function testLevels() {
  const TESTS_PER_LEVEL = 10;

  for (let level = 1; level <= 20; level++) {
    console.log(`\n=== LEVEL ${level} ===`);

    for (let i = 0; i < TESTS_PER_LEVEL; i++) {
      const problem = generateLevel(level);

      const calc = evalWithPEMDAS(problem.vars, problem.ops);

      const expr = problem.vars
        .map((v: number, idx: number) => (idx < problem.ops.length ? `${v} ${problem.ops[idx]}` : `${v}`))
        .join(" ");

      const pass = calc === problem.target;

      console.log(
        `${i + 1}. ${expr} = ${problem.target}  ` +
        (pass ? "✓ correct" : `✗ WRONG (got ${calc})`)
      );

      if (!pass) {
        console.error("FULL PROBLEM:", problem);
        process.exit(1);
      }
    }
  }

  console.log("\nAll tests passed.");
}

testLevels();

function printLevels() {
  for (let level = 1; level <= 20; level++) {
    const problem = generateLevel(level);

    console.log(`Level ${level}`, problem);
  }
}

printLevels()

function printLevelScoreTable() {
  const times = [1, 5, 10, 15, 20];

  console.log("\n=== Score Table by Level (1–20) ===\n");

  for (let level = 1; level <= 30; level+=2) {
    const problem = generateLevel(level);
    const diff = problem.difficultyScore;

    console.log(`Level ${level}  (difficulty=${diff.toFixed(2)})`);
    console.log("Time(s) | Score");
    console.log("----------------");

    for (const t of times) {
      const score = calculateScoreGain(diff, t);
      console.log(`${t.toString().padEnd(7)} | ${score}`);
    }

    console.log("\n");
  }
}

printLevelScoreTable();
