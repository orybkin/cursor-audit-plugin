import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { stdin } from "bun";

const STATE_PATH = resolve(".cursor/hooks/state/audit.json");
const MIN_TURNS = 10;

interface StopHookInput {
  generation_id?: string;
  status: string;
  loop_count: number;
}

interface State {
  turnsSinceLastRun: number;
  lastProcessedGenerationId: string | null;
}

function loadState(): State {
  const fallback: State = { turnsSinceLastRun: 0, lastProcessedGenerationId: null };
  if (!existsSync(STATE_PATH)) return fallback;
  try {
    const parsed = JSON.parse(readFileSync(STATE_PATH, "utf-8"));
    return {
      turnsSinceLastRun: typeof parsed.turnsSinceLastRun === "number" ? parsed.turnsSinceLastRun : 0,
      lastProcessedGenerationId: typeof parsed.lastProcessedGenerationId === "string" ? parsed.lastProcessedGenerationId : null,
    };
  } catch {
    return fallback;
  }
}

function saveState(state: State): void {
  const dir = dirname(STATE_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n", "utf-8");
}

const input: StopHookInput = JSON.parse(await stdin.text());
const state = loadState();

if (input.generation_id && input.generation_id === state.lastProcessedGenerationId) {
  console.log(JSON.stringify({}));
  process.exit(0);
}

state.lastProcessedGenerationId = input.generation_id ?? null;

const counted = input.status === "completed" && input.loop_count === 0;
if (counted) state.turnsSinceLastRun++;

if (state.turnsSinceLastRun >= MIN_TURNS) {
  state.turnsSinceLastRun = 0;
  saveState(state);
  console.log(JSON.stringify({ followup_message: "Audit yourself. Follow the correct *.audit.md doc. E.g. for the train control agent the audit doc is train_control.audit.md. If the doc is missing, improvise." }));
} else {
  saveState(state);
  console.log(JSON.stringify({}));
}
