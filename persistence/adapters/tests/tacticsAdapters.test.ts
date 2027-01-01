import Tactics from "../../../domainCore/Tactics";
import { defaultTacticsStorePort } from "../tacticsAdapters";
import { tacticsRepository } from "../../repositories/repositories";
import { toTacticsEntityData } from "../../mappers/tacticsMapper";

jest.mock("../../datasource/datasource", () => ({
    __esModule: true,
    default: {},
}));

jest.mock("../../repositories/repositories", () => ({
    tacticsRepository: {
        save: jest.fn(),
        find: jest.fn(),
    },
}));

const findMock = jest.mocked(tacticsRepository.find);
const saveMock = jest.mocked(tacticsRepository.save);

describe("tacticsAdapters match association", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("saves the supplied association without adding side to the domain object", async () => {
        const tactics = new Tactics(42, "3-5-2");
        tactics.version = 3;
        saveMock.mockResolvedValue(toTacticsEntityData(tactics, "away"));

        const saved = await defaultTacticsStorePort.saveForMatch(42, "away", tactics);

        expect(saveMock).toHaveBeenCalledWith(expect.objectContaining({
            matchId: 42,
            side: "away",
            version: 3,
        }));
        expect(saved.version).toBe(3);
        expect(saved).not.toHaveProperty("side");
        expect(tactics).not.toHaveProperty("side");
    });

    it.each([false, true])("labels both tactics regardless of row order (reversed: %s)", async (reversed) => {
        const home = toTacticsEntityData(new Tactics(42, "4-4-2"), "home");
        const away = toTacticsEntityData(new Tactics(42, "3-5-2"), "away");
        findMock.mockResolvedValue(reversed ? [away, home] : [home, away]);

        const result = await defaultTacticsStorePort.findByMatchId(42);

        expect(result.homeTactics?.formation).toBe("4-4-2");
        expect(result.awayTactics?.formation).toBe("3-5-2");
    });

    it("returns null for missing tactics", async () => {
        findMock.mockResolvedValue([]);
        await expect(defaultTacticsStorePort.findByMatchId(42)).resolves.toEqual({
            homeTactics: null,
            awayTactics: null,
        });

        findMock.mockResolvedValue([toTacticsEntityData(new Tactics(42), "away")]);
        const result = await defaultTacticsStorePort.findByMatchId(42);

        expect(result.homeTactics).toBeNull();
        expect(result.awayTactics).toBeInstanceOf(Tactics);
    });

    it("rejects an invalid persisted association", async () => {
        findMock.mockResolvedValue([{
            ...toTacticsEntityData(new Tactics(42), "home"),
            side: "invalid",
        }]);

        await expect(defaultTacticsStorePort.findByMatchId(42)).rejects.toThrow(
            "Invalid tactics side for match 42: invalid."
        );
    });
});
