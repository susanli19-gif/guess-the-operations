// src/lib/problemService.ts
export type Question = {
  vars: number[];                     // [v1, v2, v3, ...]
  ops: ("+" | "-" | "*" | "/")[];     // [op1, op2, ...] length = vars.length - 1
  target: number;                     // final result
  difficultyScore: number;
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion(
  maxInput: number,
  maxTarget: number,
  numVars: number
): Question {
  if (numVars < 2) {
    throw new Error("numVars must be at least 2");
  }

  const allOps: Array<"+" | "-" | "*" | "/"> = ["+", "-", "*", "/"];

  while (true) {
    const vars = Array.from({ length: numVars }, () => randInt(1, maxInput));

    const ops: ("+" | "-" | "*" | "/")[] = Array.from(
      { length: numVars - 1 },
      () => allOps[randInt(0, allOps.length - 1)]
    );

    let patternInvalid = false;

    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      const next = vars[i + 1];

      if ((op === "*" || op === "/") && next === 1) {
        patternInvalid = true;
        break;
      }

      if (i > 0) {
        const prevOp = ops[i - 1];
        const prevOperand = vars[i];

        const inverseMulDiv =
          (prevOp === "*" && op === "/" && next === prevOperand) ||
          (prevOp === "/" && op === "*" && next === prevOperand);

        const inverseAddSub =
          (prevOp === "+" && op === "-" && next === prevOperand) ||
          (prevOp === "-" && op === "+" && next === prevOperand);

        if (inverseMulDiv || inverseAddSub) {
          patternInvalid = true;
          break;
        }
      }
    }

    if (patternInvalid) {
      continue;
    }

    const expr = vars
      .map((n, i) => (i < ops.length ? `${n}${ops[i]}` : `${n}`))
      .join("");

    let value: number;

    try {
      value = eval(expr);
    } catch {
      continue;
    }

    if (
      !Number.isFinite(value) ||
      Math.round(value) !== value ||
      value < 0 ||
      value > maxTarget
    ) {
      continue;
    }

    return {
      vars,
      ops,
      target: value,
      difficultyScore: -1,
    };
  }
}

export function generateLevel(level: number): Question {
    let max_input = 9 + (level/2) | 0;
    let max_target = 9 + (level/2) | 0;
    let num_vars = (1 + Math.log(level + 2) / Math.log(2.2)) | 0;

    const problem = generateQuestion(max_input, max_target, num_vars);

    const varExp = Math.pow(5, num_vars - 2);
    const rangeLinear = 0.25 * ((max_input - 9) + (max_target - 9));
    const difficultyScore = varExp + rangeLinear;

    return {
        ...problem,
        difficultyScore
    };
}


