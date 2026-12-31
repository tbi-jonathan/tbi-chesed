import { describe, expect, it } from "vitest";
import { oldHostRedirect } from "@/server/security/old-host";

const OLD = "old.example.test";
const MOVE = { oldHost: OLD, newOrigin: "https://care.example.test" };

describe("the old address", () => {
  it("does not redirect any host before a TBI domain is configured", () => {
    for (const host of [OLD, "crc-care.vercel.app", "tbi-chesed-demo.vercel.app"]) expect(oldHostRedirect(host, "/v/private", "?token=example")).toBeNull();
  });
  it("sends ordinary paths, with their query, to the new address", () => {
    expect(oldHostRedirect(OLD, "/", "", MOVE)).toBe("https://care.example.test/");
    expect(oldHostRedirect(OLD, "/v/abc123", "?evening=1", MOVE)).toBe("https://care.example.test/v/abc123?evening=1");
    expect(oldHostRedirect("OLD.example.test:443", "/inbox", "", MOVE)).toBe("https://care.example.test/inbox");
    expect(oldHostRedirect(OLD, "/api/health", "", MOVE)).toBe("https://care.example.test/api/health");
    expect(oldHostRedirect(OLD, "/api/authorize-not", "", MOVE)).not.toBeNull();
  });

  it("keeps sign-in, the connector, discovery files and the schedule on the old address", () => {
    for (const path of ["/api/auth/callback/google", "/api/auth", "/api/mcp", "/api/mcp/sse", "/oauth/consent", "/.well-known/oauth-authorization-server", "/.well-known/oauth-protected-resource/api/mcp", "/api/cron/daily", "/API/AUTH/callback"]) {
      expect(oldHostRedirect(OLD, path, "", MOVE), path).toBeNull();
    }
  });

  it("leaves the new address, preview hosts and a missing host alone", () => {
    for (const host of ["care.example.test", "crc-care-git-v2-some-team.vercel.app", "crc-care-abc123-some-team.vercel.app", "evil-crc-care.vercel.app", "localhost:3000", null, undefined, ""]) {
      expect(oldHostRedirect(host, "/inbox", "", MOVE), String(host)).toBeNull();
    }
  });
});
