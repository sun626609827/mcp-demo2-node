import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import express from "express";

// 创建 Express 应用
const app = express();

// 解析 JSON 请求体
app.use(express.json());

// 存储传输层实例（实际应用中可能需要支持多个会话）
let transport = null;

// 初始化 MCP 服务器
const server = new Server(
  {
    name: "hello-world-app",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// 注册工具列表处理器
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "hello",
      description: "返回 'Hello World!' 字符串",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
  ],
}));

// 注册工具调用处理器
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "hello") {
    console.log("hello tool called");
    return {
      content: [
        {
          type: "text",
          text: "Hello World!",
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// SSE 连接端点：客户端通过此路径建立长连接
app.get("/sse", async (req, res) => {
  console.log("收到 SSE 连接请求");
  
  // 设置 SSE 响应头
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // 创建 SSE 传输层
  transport = new SSEServerTransport("/messages", res);
  
  // 连接服务器到传输层
  await server.connect(transport);
  
  console.log("SSE 连接已建立");
});

// 消息接收端点：客户端通过此路径向服务器发送请求
app.post("/messages", async (req, res) => {
  console.log("收到客户端消息");
  
  if (transport) {
    try {
      await transport.handlePostMessage(req, res);
    } catch (error) {
      console.error("处理消息时出错:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  } else {
    res.status(400).json({ error: "SSE connection not established" });
  }
});

// 健康检查端点
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// 启动 HTTP 服务
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`SSE server started on http://${HOST}:${PORT}`);
  console.log(`SSE endpoint: http://localhost:${PORT}/sse`);
});
