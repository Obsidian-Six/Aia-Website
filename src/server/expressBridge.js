import express from "express";
import cors from "cors";
import { Readable } from "node:stream";
import { EventEmitter } from "node:events";
import apiRouter from "./routes/index.js";
import { ensureServerBootstrapped } from "./bootstrap.js";

const globalForExpress = globalThis;

function createExpressApp() {
  const app = express();
  app.set("trust proxy", 1);

  const allowedOrigins = [
    ...(process.env.FRONTEND_URL || "")
      .split(",")
      .map((url) => url.trim().replace(/\/$/, "")),
    "http://localhost:3000",
    "http://localhost:5173",
    "https://aia-website-rose.vercel.app",
  ].filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    })
  );

  app.use(express.json({ limit: "50mb" }));
  app.use(
    express.urlencoded({
      extended: true,
      limit: "50mb",
    })
  );

  app.use("/api", apiRouter);

  app.use((err, _req, res, _next) => {
    console.error("[API Error]:", err);
    if (res.headersSent) return;
    const status = err.status || err.statusCode || 500;
    res.status(status).json({
      success: false,
      message: err.message || "Internal server error.",
    });
  });

  return app;
}

function getExpressApp() {
  if (!globalForExpress.__aiaExpressApp) {
    globalForExpress.__aiaExpressApp = createExpressApp();
  }
  return globalForExpress.__aiaExpressApp;
}

function createNodeResponse() {
  const emitter = new EventEmitter();
  const headersMap = new Map();
  const chunks = [];

  const res = {
    statusCode: 200,
    statusMessage: "OK",
    headersSent: false,
    writable: true,
    writableEnded: false,
    finished: false,
    locals: {},

    on: (...args) => {
      emitter.on(...args);
      return res;
    },
    once: (...args) => {
      emitter.once(...args);
      return res;
    },
    off: (...args) => {
      emitter.off(...args);
      return res;
    },
    addListener: (...args) => {
      emitter.addListener(...args);
      return res;
    },
    removeListener: (...args) => {
      emitter.removeListener(...args);
      return res;
    },
    emit: (...args) => emitter.emit(...args),
    listenerCount: (...args) => emitter.listenerCount(...args),

    setHeader(name, value) {
      headersMap.set(String(name).toLowerCase(), { name, value });
      return res;
    },
    getHeader(name) {
      return headersMap.get(String(name).toLowerCase())?.value;
    },
    getHeaders() {
      const out = {};
      for (const [key, entry] of headersMap.entries()) {
        out[key] = entry.value;
      }
      return out;
    },
    getHeaderNames() {
      return Array.from(headersMap.keys());
    },
    hasHeader(name) {
      return headersMap.has(String(name).toLowerCase());
    },
    removeHeader(name) {
      headersMap.delete(String(name).toLowerCase());
    },
    appendHeader(name, value) {
      const prev = res.getHeader(name);
      if (!prev) {
        return res.setHeader(name, value);
      }
      const next = Array.isArray(prev)
        ? prev.concat(value)
        : [prev].concat(value);
      return res.setHeader(name, next);
    },
    writeHead(statusCode, statusMessage, headers) {
      res.statusCode = statusCode;
      let hdrs = headers;
      if (typeof statusMessage === "object" && statusMessage !== null) {
        hdrs = statusMessage;
      } else if (typeof statusMessage === "string") {
        res.statusMessage = statusMessage;
      }
      if (hdrs) {
        for (const [k, v] of Object.entries(hdrs)) {
          if (v !== undefined) res.setHeader(k, v);
        }
      }
      res.headersSent = true;
      return res;
    },
    flushHeaders() {
      res.headersSent = true;
    },
    cork() {},
    uncork() {},
    destroy() {
      res.writable = false;
      res.writableEnded = true;
      res.finished = true;
      emitter.emit("close");
      return res;
    },
    write(chunk, encoding, callback) {
      let enc = encoding;
      let cb = callback;
      if (typeof encoding === "function") {
        cb = encoding;
        enc = "utf8";
      }
      res.headersSent = true;
      if (chunk !== null && chunk !== undefined) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc));
      }
      if (typeof cb === "function") cb();
      return true;
    },
    end(chunk, encoding, callback) {
      let data = chunk;
      let enc = encoding;
      let cb = callback;
      if (typeof chunk === "function") {
        cb = chunk;
        data = undefined;
      } else if (typeof encoding === "function") {
        cb = encoding;
        enc = "utf8";
      }
      res.headersSent = true;
      if (data !== null && data !== undefined) {
        chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(data, enc));
      }
      res.writable = false;
      res.writableEnded = true;
      res.finished = true;
      if (typeof cb === "function") cb();
      emitter.emit("finish");
      emitter.emit("close");
      return res;
    },
    toWebResponse(method) {
      const headers = new Headers();
      for (const [key, entry] of headersMap.entries()) {
        if (Array.isArray(entry.value)) {
          for (const item of entry.value) {
            headers.append(key, String(item));
          }
        } else if (entry.value !== undefined) {
          headers.set(key, String(entry.value));
        }
      }

      const noBodyStatuses = [101, 204, 205, 304];
      const body =
        noBodyStatuses.includes(res.statusCode) || method === "HEAD"
          ? null
          : Buffer.concat(chunks);

      return new Response(body, {
        status: res.statusCode,
        statusText: res.statusMessage,
        headers,
      });
    },
  };

  return res;
}

function buildNodeRequest(nextRequest) {
  const url = new URL(nextRequest.url);
  const headers = {};
  nextRequest.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });

  const stream = nextRequest.body
    ? Readable.fromWeb(nextRequest.body)
    : Readable.from([]);

  if (
    nextRequest.body &&
    headers["content-length"] === undefined &&
    headers["transfer-encoding"] === undefined
  ) {
    headers["transfer-encoding"] = "chunked";
  }

  stream.method = nextRequest.method;
  stream.url = `${url.pathname}${url.search}`;
  stream.originalUrl = `${url.pathname}${url.search}`;
  stream.headers = headers;
  stream.httpVersion = "1.1";
  stream.httpVersionMajor = 1;
  stream.httpVersionMinor = 1;
  stream.socket = {
    encrypted: url.protocol === "https:",
    remoteAddress: headers["x-forwarded-for"] || "127.0.0.1",
    destroy() {},
  };
  stream.connection = stream.socket;

  return stream;
}

export async function handleExpressRequest(nextRequest) {
  await ensureServerBootstrapped();

  const app = getExpressApp();
  const nodeReq = buildNodeRequest(nextRequest);
  const nodeRes = createNodeResponse();

  await new Promise((resolve, reject) => {
    nodeRes.on("finish", resolve);
    nodeRes.on("close", resolve);
    nodeRes.on("error", reject);

    app(nodeReq, nodeRes, (err) => {
      if (err) {
        if (!nodeRes.headersSent) {
          nodeRes.statusCode = err.status || 500;
          nodeRes.setHeader("Content-Type", "application/json");
          nodeRes.end(
            JSON.stringify({
              success: false,
              message: err.message || "Internal server error.",
            })
          );
        }
        return;
      }

      if (!nodeRes.headersSent && !nodeRes.finished) {
        nodeRes.statusCode = 404;
        nodeRes.setHeader("Content-Type", "application/json");
        nodeRes.end(
          JSON.stringify({
            success: false,
            message: `API route not found: ${nextRequest.method} ${nodeReq.url}`,
          })
        );
      }
    });
  });

  return nodeRes.toWebResponse(nextRequest.method);
}
