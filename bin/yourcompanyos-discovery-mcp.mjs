#!/usr/bin/env node
import { startHttpServer, startStdioServer } from "../src/server.mjs";

const args = process.argv.slice(2);
const useHttp = args.includes("--http");

if (useHttp) {
  const portIndex = args.indexOf("--port");
  const hostIndex = args.indexOf("--host");
  const port = portIndex !== -1 ? Number(args[portIndex + 1]) : Number(process.env.PORT || 8787);
  const host = hostIndex !== -1 ? args[hostIndex + 1] : process.env.HOST || "127.0.0.1";
  startHttpServer({ host, port });
} else {
  startStdioServer();
}
