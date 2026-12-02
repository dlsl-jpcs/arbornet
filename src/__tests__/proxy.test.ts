import { NextRequest } from "next/server";
import { config, proxy } from "@/proxy";

const req = () => new NextRequest("http://localhost/admin/species");

describe("admin gate (proxy)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("covers every /admin route", () => {
    expect(config.matcher).toBe("/admin/:path*");
  });

  it("serves the admin in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(proxy(req()).status).toBe(200);
  });

  it("hides the admin with a 404 in production by default", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PREVIEW", "");
    expect(proxy(req()).status).toBe(404);
  });

  it("serves it in production only when ADMIN_PREVIEW=1 is set", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_PREVIEW", "1");
    expect(proxy(req()).status).toBe(200);
  });
});
