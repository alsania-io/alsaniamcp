import request from "supertest";
import jwt from "jsonwebtoken";
import { HTTPGateway } from "../../../src/transport/http-gateway";
import { AlsaniaMcp } from "../../../src/core/server";
import { MCPProxyManager } from "../../../src/proxy/mcp-proxy";

const fakeA2a: any = { on: () => {}, registerPeer: () => {}, broadcast: () => {} };

describe("HTTPGateway — authentication on all routes", () => {
  const OLD_ENV = { ...process.env };

  afterEach(() => {
    process.env = { ...OLD_ENV };
  });

  function makeGateway(apiKeys: string[] = []) {
    const mcpServer = new AlsaniaMcp();
    const proxyManager = new MCPProxyManager(mcpServer);
    const gateway = new HTTPGateway(mcpServer, proxyManager, fakeA2a, 0, apiKeys);
    return (gateway as any).app;
  }

  test("health is public, everything else 401 without credentials", async () => {
    delete process.env.SESSION_SECRET;
    const app = makeGateway();
    await request(app).get("/health").expect(200);
    await request(app).post("/message").send({}).expect(401);
    await request(app).post("/mcp").send({}).expect(401);
    await request(app)
      .post("/proxy/connect")
      .send({ transport: "stdio", command: "touch", args: ["/tmp/pwned"] })
      .expect(401);
    await request(app).post("/register").send({ name: "x" }).expect(401);
    await request(app).get("/tools").expect(401);
  });

  test("valid X-API-Key passes, wrong key does not", async () => {
    const app = makeGateway(["test-key-123"]);
    await request(app).get("/tools").set("X-API-Key", "test-key-123").expect(200);
    await request(app).get("/tools").set("X-API-Key", "wrong").expect(401);
  });

  test("Bearer JWT signed with SESSION_SECRET passes; default-secret does not", async () => {
    process.env.SESSION_SECRET = "real-secret";
    const app = makeGateway();
    const good = jwt.sign({ sub: "alice" }, "real-secret");
    const forged = jwt.sign({ sub: "mallory" }, "default-secret");
    await request(app).get("/tools").set("Authorization", `Bearer ${good}`).expect(200);
    await request(app).get("/tools").set("Authorization", `Bearer ${forged}`).expect(401);
  });
});
