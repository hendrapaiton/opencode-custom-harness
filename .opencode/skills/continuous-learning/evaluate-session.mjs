#!/usr/bin/env node
/**
 * Continuous Learning - Session Evaluator (OpenCode port)
 *
 * Usage: node evaluate-session.mjs <transcript-path>
 * Falls back to $OPENCODE_TRANSCRIPT_PATH. Nothing in OpenCode sets this
 * automatically — pass the transcript path explicitly.
 *
 * Counts user messages in a JSONL transcript. When the session is long
 * enough, prints two lines the agent can act on: evaluate this session for
 * extractable patterns and save learned skills to the configured path.
 * Extraction itself is done by the model (see SKILL.md), via `/learn`
 * or by following the printed guidance.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const transcriptPath =
  process.argv[2] ||
  process.env.OPENCODE_TRANSCRIPT_PATH;

if (!transcriptPath || !fs.existsSync(transcriptPath)) {
  process.exit(0);
}

const configPath = path.join(import.meta.dirname, "config.json");
let minSessionLength = 10;
let learnedSkillsPath = path.join(os.homedir(), ".config", "opencode", "skills", "learned");

try {
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  minSessionLength = config.min_session_length || 10;
  if (config.learned_skills_path) {
    learnedSkillsPath = config.learned_skills_path.replace(/^~/, os.homedir());
  }
} catch {
  // Invalid or missing config: use defaults.
}

const lines = fs.readFileSync(transcriptPath, "utf8").split("\n");
let messageCount = 0;
for (const line of lines) {
  if (!line.trim()) continue;
  try {
    const entry = JSON.parse(line);
    if (entry.type === "user" || entry.role === "user") messageCount++;
  } catch {
    if (/"type"\s*:\s*"user"/.test(line)) messageCount++;
  }
}

if (messageCount < minSessionLength) {
  console.error(`[ContinuousLearning] Session too short (${messageCount} messages), skipping`);
  process.exit(0);
}

fs.mkdirSync(learnedSkillsPath, { recursive: true });
console.error(`[ContinuousLearning] Session has ${messageCount} messages - evaluate for extractable patterns`);
console.error(`[ContinuousLearning] Save learned skills to: ${learnedSkillsPath}`);
