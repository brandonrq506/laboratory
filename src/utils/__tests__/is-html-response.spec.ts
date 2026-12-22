import { describe, expect, it } from "vitest";
import { isHtmlResponse } from "../is-html-response";

describe("isHtmlResponse", () => {
  it("should return true when Content-Type is text/html", () => {
    const headers = {
      "Content-Type": "text/html",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });

  it("should return true when Content-Type is text/html with charset", () => {
    const headers = {
      "Content-Type": "text/html; charset=utf-8",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });

  it("should return true when Content-Type is TEXT/HTML (case insensitive)", () => {
    const headers = {
      "Content-Type": "TEXT/HTML",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });

  it("should return false when Content-Type is application/json", () => {
    const headers = {
      "Content-Type": "application/json",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should return false when Content-Type is not defined", () => {
    const headers = {};

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should return false when Content-Type is null", () => {
    const headers = {
      "Content-Type": null,
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should return false when Content-Type is undefined", () => {
    const headers = {
      "Content-Type": undefined,
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should return false when Content-Type is an empty string", () => {
    const headers = {
      "Content-Type": "",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should handle numeric Content-Type values", () => {
    const headers = {
      "Content-Type": 123,
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(false);
  });

  it("should return true when content-type uses lowercase header key", () => {
    const headers = {
      "content-type": "text/html",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });

  it("should return true when Content-Type uses mixed casing", () => {
    const headers = {
      "CoNtEnT-TyPe": "text/html",
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });

  it("should return true for axios-style headers with getter", () => {
    const headers = {
      get: (headerName: string) => {
        if (headerName === "Content-Type") {
          return "text/html; charset=utf-8";
        }

        return undefined;
      },
    };

    const result = isHtmlResponse(headers);

    expect(result).toBe(true);
  });
});
