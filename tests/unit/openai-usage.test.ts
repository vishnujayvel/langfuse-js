import { describe, expect, it } from "vitest";

import { parseUsageDetailsFromResponse } from "../../packages/openai/src/parseOpenAI.js";

describe("parseUsageDetailsFromResponse", () => {
  it("maps embedding usage to input and total tokens", () => {
    const response = {
      object: "list",
      data: [{ object: "embedding", index: 0, embedding: [0.1, 0.2] }],
      model: "text-embedding-3-small",
      usage: { prompt_tokens: 8, total_tokens: 8 },
    };

    expect(parseUsageDetailsFromResponse(response)).toEqual({
      input: 8,
      total: 8,
    });
  });

  it("maps chat completion usage to input, output and total tokens", () => {
    const response = {
      usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
    };

    expect(parseUsageDetailsFromResponse(response)).toEqual({
      input: 10,
      output: 5,
      total: 15,
    });
  });

  it("maps Responses API usage to input, output and total tokens", () => {
    const response = {
      usage: { input_tokens: 7, output_tokens: 3, total_tokens: 10 },
    };

    expect(parseUsageDetailsFromResponse(response)).toEqual({
      input: 7,
      output: 3,
      total: 10,
    });
  });

  it.each([
    ["no usage", { data: [] }],
    ["null usage", { usage: null }],
    ["non-number tokens", { usage: { prompt_tokens: "8", total_tokens: 8 } }],
    [
      "null completion tokens",
      { usage: { prompt_tokens: 8, completion_tokens: null, total_tokens: 8 } },
    ],
  ])("returns undefined for %s", (_label, response) => {
    expect(parseUsageDetailsFromResponse(response)).toBeUndefined();
  });
});
