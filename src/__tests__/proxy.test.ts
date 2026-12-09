import { NextRequest } from "next/server";
import { config, proxy } from "@/proxy";
import { createSessionToken, hashPassword, SESSION_COOKIE } from "@/lib/admin/auth";

const SECRET = "test-secret";
const req = (path = "/admin/species", token?: string) =>
  new NextRequest(`http://localhost${path}`, token ? { headers: { cookie: `${SESSION_COOKIE}=${token}` } } : undefined);

function configure() {
  vi.stubEnv("ADMIN_USERS", `admin@arbornet.test=${hashPassword("correct horse battery")}`);
  vi.stubEnv("ADMIN_SESSION_SECRET", SECRET);
}

describe("admin gate (proxy)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("covers every /admin route", () => {
    expect(config.matcher).toBe("/admin/:path*");
  });

  describe("no admin account configured", () => {
    it("serves the admin in development", () => {
      vi.stubEnv("NODE_ENV", "development");
      expect(proxy(req()).status).toBe(200);
    });

    it("hides the admin with a 404 in production", () => {
      vi.stubEnv("NODE_ENV", "production");
      expect(proxy(req()).status).toBe(404);
    });
  });

  describe("admin account configured", () => {
    beforeEach(configure);

    it("redirects to login without a session", () => {
      const res = proxy(req());
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("http://localhost/admin/login");
    });

    it("redirects when the session is forged", () => {
      expect(proxy(req("/admin/species", createSessionToken("wrong-secret"))).status).toBe(307);
    });

    it("redirects when the session has expired", () => {
      expect(proxy(req("/admin/species", createSessionToken(SECRET, 0))).status).toBe(307);
    });

    it("lets a valid session through", () => {
      expect(proxy(req("/admin/species", createSessionToken(SECRET))).status).toBe(200);
    });

    it("always serves the login page", () => {
      expect(proxy(req("/admin/login")).status).toBe(200);
    });
  });
});
