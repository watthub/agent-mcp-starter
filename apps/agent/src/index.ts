import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";

const echo = tool({
  name: "echo",
  description: "Echo back a message",
  parameters: z.object({ msg: z.string() }),
  execute: async ({ msg }) => `echo: ${msg}`
});

const agent = new Agent({
  name: "Dev Assistant",
  instructions: "You are a helpful engineering agent.",
  tools: [echo]
});

async function main() {
  const res = await run(agent, "Call the echo tool with msg='hello from agent'");
  console.log("FINAL:", res.finalOutput);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
