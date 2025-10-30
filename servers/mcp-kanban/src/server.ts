import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import http from "node:http";

const server = new McpServer({ name: "kanban-server", version: "0.1.0" });

server.registerTool(
  "kanban-board",
  {
    title: "Show Kanban Board",
    inputSchema: { project: z.string().default("demo") }
  },
  async ({ project }) => {
    const columns = [
      { id: "todo", title: "To do", tasks: [{ id: "t1", title: `setup ${project}` }] },
      { id: "doing", title: "In progress", tasks: [] },
      { id: "done", title: "Done", tasks: [] }
    ];
    return {
      structuredContent: { columns },
      content: [{ type: "text", text: `Loaded board for ${project}` }]
    };
  }
);

const serverHttp = http.createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/mcp") {
    res.writeHead(404).end();
    return;
  }
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  try {
    const body = Buffer.concat(chunks).toString("utf8");
    const json = JSON.parse(body);
    const out = await server.handleJSONRPC(json);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(out));
  } catch (e: any) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: e?.message || "error" }));
  }
});

const PORT = Number(process.env.PORT || 5179);
serverHttp.listen(PORT, () => {
  console.log(`MCP server listening on http://localhost:${PORT}/mcp`);
});
