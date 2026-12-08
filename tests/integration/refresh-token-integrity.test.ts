import "dotenv/config";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import {
    beforeAll,
    afterAll,
    beforeEach,
    afterEach,
    describe,
    it,
    expect,
} from "vitest";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
}

const url = new URL(databaseUrl);

if (
    !["localhost", "127.0.0.1"].includes(url.hostname) ||
    url.port !== "5434" ||
    url.pathname !== "/plantcare"
) {
    throw new Error(
        "Database integrity tests require the local lab database"
    );
}

const client = new Client({
    connectionString: databaseUrl,
});

let userId: string;
let sessionA: string;
let sessionB: string;

async function createToken(
    sessionId: string,
    parentTokenId: string | null = null,
) {
    const id = randomUUID();

    await client.query(
        `
      INSERT INTO "RefreshToken" (
        "id",
        "sessionId",
        "parentTokenId",
        "tokenHash",
        "expiresAt",
        "createdAt"
      )
      VALUES ($1, $2, $3, $4, $5, $6)
    `,
        [
            id,
            sessionId,
            parentTokenId,
            randomUUID(),
            new Date(Date.now() + 86400000),
            new Date(),
        ],
    );

    return id;
}

describe("RefreshToken database integrity", () => {
    beforeAll(async () => {
        await client.connect();
    });

    afterAll(async () => {
        await client.end();
    });

    beforeEach(async () => {
        await client.query("BEGIN");

        userId = randomUUID();
        sessionA = randomUUID();
        sessionB = randomUUID();

        const now = new Date();

        await client.query(
            `
        INSERT INTO "User" (
          "id",
          "email",
          "passwordHash",
          "createdAt",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5)
      `,
            [
                userId,
                `${userId}@example.test`,
                "test-password-hash",
                now,
                now,
            ],
        );

        for (const sessionId of [sessionA, sessionB]) {
            await client.query(
                `
          INSERT INTO "Session" (
            "id",
            "userId",
            "expiresAt",
            "lastActivityAt",
            "createdAt"
          )
          VALUES ($1, $2, $3, $4, $5)
        `,
                [
                    sessionId,
                    userId,
                    new Date(Date.now() + 86400000),
                    now,
                    now,
                ],
            );
        }
    });

    afterEach(async () => {
        await client.query("ROLLBACK");
    });

    it("DB-01: allows root tokens without parents", async () => {
        const rootA = await createToken(sessionA);
        const rootB = await createToken(sessionB);

        expect(rootA).toBeDefined();
        expect(rootB).toBeDefined();
    });

    it("DB-02: allows a child in the same session", async () => {
        const parent = await createToken(sessionA);

        const child = await createToken(sessionA, parent);

        const result = await client.query(
            `
        SELECT "sessionId", "parentTokenId"
        FROM "RefreshToken"
        WHERE "id" = $1
      `,
            [child],
        );

        expect(result.rows[0]).toMatchObject({
            sessionId: sessionA,
            parentTokenId: parent,
        });
    });

    it("DB-03: rejects cross-session lineage", async () => {
        const parent = await createToken(sessionA);

        await expect(
            createToken(sessionB, parent),
        ).rejects.toMatchObject({
            code: "23503",
            constraint:
                "RefreshToken_parentTokenId_sessionId_fkey",
        });
    });

    it("DB-04: rejects multiple children from one parent", async () => {
        const parent = await createToken(sessionA);

        await createToken(sessionA, parent);

        await expect(
            createToken(sessionA, parent),
        ).rejects.toMatchObject({
            code: "23505",
            constraint: "RefreshToken_parentTokenId_key",
        });
    });

    it("DB-05: rejects a nonexistent parent", async () => {
        await expect(
            createToken(sessionA, randomUUID()),
        ).rejects.toMatchObject({
            code: "23503",
            constraint:
                "RefreshToken_parentTokenId_sessionId_fkey",
        });
    });
});