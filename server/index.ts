import "dotenv/config";
import express from "express";
import cors from "cors";
import {
  createSandboxConnection,
  getCompany,
  getDirectory,
  getIndividualDetail,
  FinchNotImplementedError,
} from "./finch.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Tokens never leave the server — keyed by providerId
const tokenStore = new Map<string, string>();

function isNotImplemented(err: unknown): boolean {
  return (
    err instanceof FinchNotImplementedError ||
    (err as { status?: number })?.status === 501
  );
}

app.post("/api/sandbox/connect", async (req, res) => {
  try {
    const providerId: string = req.body.providerId ?? "adp";
    const result = await createSandboxConnection(providerId);
    tokenStore.set(providerId, result.accessToken);
    res.json({ providerId }); // only return providerId, never the token
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create sandbox connection" });
  }
});

app.post("/api/company", async (req, res) => {
  const token = tokenStore.get(req.body.providerId);
  if (!token) {
    res
      .status(401)
      .json({
        error: "No connection found for this provider. Please reconnect.",
      });
    return;
  }
  try {
    const result = await getCompany(token);
    res.json(result);
  } catch (err) {
    if (isNotImplemented(err)) {
      res
        .status(501)
        .json({
          error: "not_implemented",
          message: "This provider does not support the company endpoint.",
        });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Failed to fetch company" });
  }
});

app.post("/api/directory", async (req, res) => {
  const token = tokenStore.get(req.body.providerId);
  if (!token) {
    res
      .status(401)
      .json({
        error: "No connection found for this provider. Please reconnect.",
      });
    return;
  }
  try {
    const result = await getDirectory(token);
    res.json(result);
  } catch (err) {
    if (isNotImplemented(err)) {
      res
        .status(501)
        .json({
          error: "not_implemented",
          message: "This provider does not support the directory endpoint.",
        });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Failed to fetch directory" });
  }
});

app.post("/api/employee-detail", async (req, res) => {
  const token = tokenStore.get(req.body.providerId);
  if (!token) {
    res
      .status(401)
      .json({
        error: "No connection found for this provider. Please reconnect.",
      });
    return;
  }
  try {
    const result = await getIndividualDetail(token, req.body.individualId);
    res.json(result);
  } catch (err) {
    if (isNotImplemented(err)) {
      res
        .status(501)
        .json({
          error: "not_implemented",
          message: "This provider does not support employee detail endpoints.",
        });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Failed to fetch employee detail" });
  }
});

app.listen(3001, () => console.log("Server running on http://localhost:3001"));
