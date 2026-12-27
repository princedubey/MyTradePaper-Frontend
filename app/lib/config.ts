/** Backend base URL. Set NEXT_PUBLIC_API_URL to point the app at another backend, such as a local one. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:3003/api/v1";
export const MCP_SERVER_URL = process.env.NEXT_PUBLIC_MCP_URL ?? "http://127.0.0.1:3003/mcp";
