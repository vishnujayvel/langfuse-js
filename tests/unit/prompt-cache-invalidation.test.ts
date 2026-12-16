import { LangfuseClient } from "@langfuse/client";
import { describe, expect, it, vi } from "vitest";

describe("prompt cache invalidation", () => {
  it("returns the new version from get() after create() adds one", async () => {
    const client = new LangfuseClient({
      publicKey: "pk-test",
      secretKey: "sk-test",
      baseUrl: "http://localhost:3000",
    });
    const server = { version: 1 };
    const promptAt = (version: number) => ({
      name: "demo",
      version,
      type: "text",
      prompt: `v${version}`,
      config: {},
      labels: ["production"],
      tags: [],
    });
    client.api.prompts.get = vi.fn(async () => promptAt(server.version));
    client.api.prompts.create = vi.fn(async () => {
      server.version += 1;
      return promptAt(server.version);
    });

    expect((await client.prompt.get("demo")).version).toBe(1);

    await client.prompt.create({
      name: "demo",
      prompt: "v2",
      labels: ["production"],
    });

    expect((await client.prompt.get("demo")).version).toBe(2);
    expect(client.api.prompts.get).toHaveBeenCalledTimes(2);
  });

  it("keeps the cache when create() fails", async () => {
    const client = new LangfuseClient({
      publicKey: "pk-test",
      secretKey: "sk-test",
      baseUrl: "http://localhost:3000",
    });
    client.api.prompts.get = vi.fn(async () => ({
      name: "demo",
      version: 1,
      type: "text",
      prompt: "v1",
      config: {},
      labels: ["production"],
      tags: [],
    }));
    client.api.prompts.create = vi.fn(async () => {
      throw new Error("create failed");
    });

    await client.prompt.get("demo");
    await expect(
      client.prompt.create({ name: "demo", prompt: "v2" }),
    ).rejects.toThrow("create failed");
    await client.prompt.get("demo");

    expect(client.api.prompts.get).toHaveBeenCalledTimes(1);
  });
});
