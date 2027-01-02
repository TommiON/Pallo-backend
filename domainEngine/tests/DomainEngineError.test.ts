import { DomainEngineError, domainEngineErrorCodes } from "../DomainEngineError";

describe("DomainEngineError", () => {
    it("preserves existing throws and defaults the message to the code", () => {
        try {
            throw new DomainEngineError(DomainEngineError.MATCH_NOT_FOUND);
        } catch (error) {
            expect(error).toBeInstanceOf(DomainEngineError);
            expect(error).toBeInstanceOf(Error);
            expect(error).toMatchObject({
                code: domainEngineErrorCodes.MATCH_NOT_FOUND,
                message: domainEngineErrorCodes.MATCH_NOT_FOUND,
                name: "DomainEngineError",
            });
        }
    });

    it("keeps the code separate from a custom message", () => {
        const error = new DomainEngineError(
            domainEngineErrorCodes.TACTICS_LOCKED,
            "Cannot modify tactics after the match starts.",
        );

        expect(error.code).toBe("TACTICS_LOCKED");
        expect(error.message).toBe("Cannot modify tactics after the match starts.");
    });
});
