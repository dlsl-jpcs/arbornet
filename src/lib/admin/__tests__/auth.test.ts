import { checkCredentials, createSessionToken, hashPassword, verifyPassword, verifySessionToken } from "../auth";

describe("password hashing", () => {
  it("verifies the right password and rejects others", () => {
    const stored = hashPassword("correct horse battery");
    expect(verifyPassword("correct horse battery", stored)).toBe(true);
    expect(verifyPassword("wrong", stored)).toBe(false);
  });

  it("salts each hash", () => {
    expect(hashPassword("same")).not.toBe(hashPassword("same"));
  });

  it("rejects malformed stored values", () => {
    expect(verifyPassword("x", "garbage")).toBe(false);
  });
});

describe("checkCredentials", () => {
  const env = {
    ADMIN_USERS: `Admin@Arbornet.test=${hashPassword("correct horse battery")},second@arbornet.test=${hashPassword("another long password")}`,
    ADMIN_SESSION_SECRET: "s",
  } as unknown as NodeJS.ProcessEnv;

  it("accepts the right pair, ignoring email case", () => {
    expect(checkCredentials(" admin@arbornet.test ", "correct horse battery", env)).toBe(true);
  });

  it("accepts every configured admin with their own password", () => {
    expect(checkCredentials("second@arbornet.test", "another long password", env)).toBe(true);
    expect(checkCredentials("second@arbornet.test", "correct horse battery", env)).toBe(false);
  });

  it("rejects a wrong email or password", () => {
    expect(checkCredentials("other@arbornet.test", "correct horse battery", env)).toBe(false);
    expect(checkCredentials("admin@arbornet.test", "nope", env)).toBe(false);
  });

  it("rejects everything when not configured", () => {
    expect(checkCredentials("a@b.co", "x", {} as NodeJS.ProcessEnv)).toBe(false);
  });
});

describe("session tokens", () => {
  it("round-trips and rejects tampering", () => {
    const token = createSessionToken("secret");
    expect(verifySessionToken(token, "secret")).toBe(true);
    expect(verifySessionToken(token, "other")).toBe(false);
    expect(verifySessionToken(`${Number(token.split(".")[0]) + 1}.${token.split(".")[1]}`, "secret")).toBe(false);
    expect(verifySessionToken(undefined, "secret")).toBe(false);
  });
});
