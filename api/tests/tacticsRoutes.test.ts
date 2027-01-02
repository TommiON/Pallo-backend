import express from "express";
import { createServer } from "http";
import Tactics from "../../domainCore/Tactics";
import { DomainEngineError } from "../../domainEngine/DomainEngineError";
import { submitTactics } from "../../controllers/submitTactics";
import tacticsRouter from "../tactics/tacticsRoutes";

jest.mock("../../controllers/submitTactics", () => ({
    submitTactics: jest.fn(),
}));

jest.mock("../authValidator", () => ({
    authValidator: ((req, res, next) => {
        res.locals.authenticatedUser = { clubId: 3 };
        next();
    }) satisfies express.RequestHandler,
}));

const submitTacticsMock = jest.mocked(submitTactics);

describe("tactics route error responses", () => {
    const app = express();
    app.use(express.json());
    app.use(tacticsRouter);
    const server = createServer(app);
    let url: string;

    beforeAll(async () => {
        await new Promise<void>((resolve, reject) => {
            server.once("error", reject);
            server.listen(0, "127.0.0.1", resolve);
        });
        const address = server.address();
        if (!address || typeof address === "string") {
            throw new Error("Expected an HTTP server address.");
        }
        url = `http://127.0.0.1:${address.port}/api/tactics`;
    });

    afterAll(async () => {
        await new Promise<void>((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    const postTactics = async (body: object) => {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const responseBody: unknown = await response.json();
        return { status: response.status, body: responseBody };
    };

    it("keeps request validation errors in the same envelope without calling the controller", async () => {
        const response = await postTactics({});

        expect(response).toEqual({
            status: 400,
            body: {
                success: false,
                errors: [{ error: "MISSING_PARAMETERS", message: "matchId" }],
            },
        });
        expect(submitTacticsMock).not.toHaveBeenCalled();
    });

    it.each([
        { code: DomainEngineError.MATCH_NOT_FOUND, status: 404, message: "Match not found." },
        { code: DomainEngineError.MATCH_UNAUTHORIZED, status: 403, message: "Match access denied." },
        { code: DomainEngineError.TACTICS_LOCKED, status: 409, message: "Tactics are locked." },
    ])("returns $code with HTTP $status and a safe message", async ({ code, status, message }) => {
        submitTacticsMock.mockResolvedValue({
            error: new DomainEngineError(code, "Internal diagnostic details."),
        });

        expect(await postTactics({ matchId: 42 })).toEqual({
            status,
            body: { success: false, errors: [{ error: code, message }] },
        });
    });

    it("preserves the successful response and authenticated club identity", async () => {
        const tactics = new Tactics(42);
        submitTacticsMock.mockResolvedValue({ updatedTactics: tactics });

        expect(await postTactics({ matchId: 42, formation: "4-4-2" })).toEqual({
            status: 200,
            body: { success: true, data: { updatedTactics: tactics } },
        });
        expect(submitTacticsMock).toHaveBeenCalledWith(42, 3, undefined, "4-4-2", undefined);
    });

    it("logs unexpected failures and returns a generic HTTP 500 error", async () => {
        const error = new Error("Internal diagnostic details.");
        const logSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        submitTacticsMock.mockRejectedValue(error);

        try {
            expect(await postTactics({ matchId: 42 })).toEqual({
                status: 500,
                body: {
                    success: false,
                    errors: [{ error: "INTERNAL_SERVER_ERROR", message: "" }],
                },
            });
            expect(logSpy).toHaveBeenCalledWith("Failed to submit tactics:", error);
        } finally {
            logSpy.mockRestore();
        }
    });
});
