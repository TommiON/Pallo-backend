import { DomainEngineError, DomainEngineErrorCode } from "../../domainEngine/DomainEngineError";
import { sendErrorResponse } from "../ApiResponse";
import { mapDomainEngineError } from "../ApiError";

describe("mapDomainEngineError", () => {
    it.each<{ code: DomainEngineErrorCode; status: number; message: string }>([
        { code: "MATCH_NOT_FOUND", status: 404, message: "Match not found." },
        { code: "MATCH_UNAUTHORIZED", status: 403, message: "Match access denied." },
        { code: "MATCH_ALREADY_PLAYED", status: 409, message: "Match already played." },
        { code: "TACTICS_LOCKED", status: 409, message: "Tactics are locked." },
        { code: "PLAYER_UNAUTHORIZED", status: 403, message: "Player selection is not permitted." },
    ])("maps $code to a safe API response with HTTP $status", ({ code, status, message }) => {
        const error = new DomainEngineError(code, "Internal diagnostic details.");

        const mapped = mapDomainEngineError(error);

        expect(mapped.status).toBe(status);
        expect(sendErrorResponse(mapped.errors)).toEqual({
            success: false,
            errors: [{ error: code, message }],
        });
        expect(error.message).toBe("Internal diagnostic details.");
    });
});
