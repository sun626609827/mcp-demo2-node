# MCP Hello World 示例 (Node.js 版本)

这是一个使用 Node.js 和 MCP 官方库开发的简单 MCP 服务器程序，支持 SSE（Server-Sent Events）传输方式。

## 仓库地址

GitHub: [https://github.com/sun626609827/mcp-demo2-node](https://github.com/sun626609827/mcp-demo2-node)

## 安装依赖

```bash
npm install
```

## 运行程序

```bash
npm start
```

或者直接运行：

```bash
node server.js
```

服务器启动后，将在 `http://0.0.0.0:3000` 上监听 SSE 连接。

## 功能说明

该程序创建了一个 MCP 服务器，提供了一个 `hello` 工具函数，调用时会返回 "Hello World!" 字符串。

## SSE 访问

服务器通过 SSE 传输方式提供服务，可以通过以下方式访问：

- SSE 端点：`http://localhost:3000/sse`
- 服务器监听地址：`0.0.0.0:3000`
- 健康检查端点：`http://localhost:3000/health`

## 服务器配置文件

### `mcp_config.json` - HTTP/SSE 传输配置

用于通过 HTTP/SSE 方式连接服务器：

```json
{
  "mcpServers": {
    "hello-world-app": {
      "url": "http://localhost:3000/sse",
      "name": "Hello World App",
      "description": "一个简单的 MCP 服务器，提供 hello 工具返回 Hello World!"
    }
  }
}
```

**注意**：当前服务器使用 SSE 传输方式，使用 `mcp_config.json` 配置。

## 配置到 Dify

要将此 MCP 服务器配置到 Dify 中，请按照以下步骤操作：

1. **启动 MCP 服务器**：
   ```bash
   npm start
   ```

2. **在 Dify 中添加 MCP 服务器**：
   - 登录 Dify，进入左侧导航栏的"工具" → "MCP"
   - 点击"添加 MCP 服务器（HTTP）"按钮
   - 填写配置信息：
     - **服务器 URL**：`http://localhost:3000/sse`
       - 如果 Dify 和 MCP 服务器在同一台机器上，使用 `http://localhost:3000/sse`
       - 如果 Dify 在远程访问，使用 `http://your-server-ip:3000/sse`（将 `your-server-ip` 替换为实际服务器 IP）
     - **名称**：Hello World App（或自定义名称）
     - **服务器标识符**：hello-world-app（小写字母、数字、下划线或连字符，最多 24 个字符）

3. **使用 MCP 工具**：
   - 在 Agent 应用中，MCP 工具会出现在工具列表中，按服务器分组
   - 在 Workflow 应用中，MCP 工具可以作为节点添加到工作流中

## 测试 SSE 连接

您可以使用以下 Node.js 代码测试 SSE 连接：

```javascript
import fetch from 'node-fetch';

async function testSSE() {
  const response = await fetch('http://localhost:3000/sse');
  const reader = response.body;
  
  for await (const chunk of reader) {
    const text = chunk.toString();
    if (text.includes('data:')) {
      console.log(text);
    }
  }
}

testSSE().catch(console.error);
```

或者使用 curl 命令：

```bash
curl -N http://localhost:3000/sse
```

## 技术实现说明

### 与 Python 版本的对比

| 特性 | Python 版本 | Node.js 版本 |
|------|------------|-------------|
| 框架 | FastMCP | Express + @modelcontextprotocol/sdk |
| 工具定义 | `@mcp.tool()` 装饰器 | `server.setRequestHandler()` |
| 参数验证 | Python 类型注解 | Zod schema（当前示例无需参数） |
| 传输层 | `mcp.run(transport="sse")` | `SSEServerTransport` + Express 路由 |
| 启动方式 | `python mcp_server.py` | `node server.js` 或 `npm start` |

### 核心组件

1. **Server**: MCP 服务器核心，处理工具注册和请求
2. **SSEServerTransport**: SSE 传输层实现，处理双向通信
3. **Express**: HTTP 服务器框架，提供路由支持
4. **路由设计**:
   - `GET /sse`: 建立 SSE 长连接
   - `POST /messages`: 接收客户端消息
   - `GET /health`: 健康检查端点

### 工作原理

1. 客户端通过 `GET /sse` 建立 SSE 连接
2. 服务器创建 `SSEServerTransport` 实例并连接到 MCP 服务器
3. 客户端通过 `POST /messages` 发送请求到服务器
4. 服务器处理请求并通过 SSE 连接返回响应

## 环境要求

- Node.js 18.0.0 或更高版本
- npm 或 yarn 包管理器

## 故障排查

### 端口被占用

如果 3000 端口被占用，可以通过环境变量修改端口：

```bash
PORT=3001 npm start
```

### 连接失败

1. 确保服务器已启动
2. 检查防火墙设置
3. 验证 URL 是否正确（注意 `/sse` 路径）
4. 查看服务器控制台日志

### 依赖安装问题

如果遇到依赖安装问题，尝试：

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```
