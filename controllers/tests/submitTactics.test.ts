import Tactics from "../../domainCore/Tactics";
import { DomainEngineError } from "../../domainEngine/DomainEngineError";
import { configureTactics } from "../../domainEngine/tactics/TacticsBuilder";
import { submitTactics } from "../submitTactics";

jest.mock("../../domainEngine/tactics/TacticsBuilder", () => ({
    configureTactics: jest.fn(),
}));

const configureTacticsMock = jest.mocked(configureTactics);

describe("submitTactics", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("returns updated tactics and forwards submission arguments", async () => {
        const tactics = new Tactics(42);
        const picks = [{ playerId: 7, position: "goalkeeper" as const }];
        configureTacticsMock.mockResolvedValue(tactics);

        await expect(submitTactics(42, 3, picks, "4-4-2", "Balanced")).resolves.toEqual({
            updatedTactics: tactics,
        });
        expect(configureTacticsMock).toHaveBeenCalledWith(42, 3, picks, "4-4-2", "Balanced");
    });

    it("returns an expected domain error for API translation", async () => {
        const error = new DomainEngineError(DomainEngineError.TACTICS_LOCKED);
        configureTacticsMock.mockRejectedValue(error);

        await expect(submitTactics(42, 3)).resolves.toEqual({ error });
    });

    it("rethrows unexpected errors for the API boundary to handle", async () => {
        const error = new Error("Persistence failed.");
        configureTacticsMock.mockRejectedValue(error);

        await expect(submitTactics(42, 3)).rejects.toBe(error);
    });
});
