import Tactics from "../../../domainCore/Tactics";
import Player from "../../../domainCore/Player";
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
        findOne: jest.fn(),
        manager: { transaction: jest.fn() },
    },
}));

const findMock = jest.mocked(tacticsRepository.find);
const saveMock = jest.mocked(tacticsRepository.save);
const findOneMock = jest.mocked(tacticsRepository.findOne);
const transactionMock = tacticsRepository.manager.transaction as jest.Mock;
const deleteSlotsMock = jest.fn();
const insertSlotsMock = jest.fn();

describe("tacticsAdapters match association", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        transactionMock.mockImplementation(async (operation) => {
            return operation({
                getRepository: (entity: { options: { name: string } }) =>
                    entity.options.name === "tactics"
                        ? tacticsRepository
                        : { delete: deleteSlotsMock, insert: insertSlotsMock },
            });
        });
    });

    it("saves the supplied association without adding side to the domain object", async () => {
        const tactics = new Tactics(42, "3-5-2");
        tactics.version = 3;
        saveMock.mockResolvedValue({ ...toTacticsEntityData(tactics, "away"), id: 12 });

        const saved = await defaultTacticsStorePort.saveForMatch(42, "away", tactics);

        expect(saveMock).toHaveBeenCalledWith(expect.objectContaining({
            matchId: 42,
            side: "away",
            version: 3,
        }));
        expect(deleteSlotsMock).toHaveBeenCalledWith({ tacticsId: 12 });
        expect(insertSlotsMock).toHaveBeenCalledWith(expect.arrayContaining([
            expect.objectContaining({ tacticsId: 12, slotIndex: 0 }),
        ]));
        expect(saved.version).toBe(3);
        expect(saved).not.toHaveProperty("side");
        expect(tactics).not.toHaveProperty("side");
    });

    it("replaces slots after locking an existing tactics row, including moved players", async () => {
        const tactics = new Tactics(42);
        tactics.id = 12;
        const player = new Player();
        player.id = 7;
        tactics.setPlayerAtPosition("forward_left", player);
        const existing = toTacticsEntityData(tactics, "home");
        findOneMock.mockResolvedValue(existing);
        saveMock.mockResolvedValue(existing);

        const saved = await defaultTacticsStorePort.saveForMatch(42, "home", tactics);

        expect(findOneMock).toHaveBeenCalledWith({
            where: { id: 12, matchId: 42, side: "home" },
            lock: { mode: "pessimistic_write" },
        });
        expect(saveMock.mock.calls[0][0]).not.toHaveProperty("lineupSlots");
        expect(deleteSlotsMock).toHaveBeenCalledWith({ tacticsId: 12 });
        expect(deleteSlotsMock.mock.invocationCallOrder[0]).toBeLessThan(insertSlotsMock.mock.invocationCallOrder[0]);
        expect(insertSlotsMock).toHaveBeenCalledWith(expect.arrayContaining([
            expect.objectContaining({ position: "forward_left", playerId: 7 }),
        ]));
        expect(saved.lineup.find(slot => slot.position === "forward_left")?.player?.id).toBe(7);
    });

    it("rejects an id belonging to another match or side", async () => {
        const tactics = new Tactics(42);
        tactics.id = 12;
        findOneMock.mockResolvedValue(null);

        await expect(defaultTacticsStorePort.saveForMatch(42, "away", tactics)).rejects.toThrow(
            "Tactics 12 not found for match 42 on side away."
        );
        expect(saveMock).not.toHaveBeenCalled();
        expect(deleteSlotsMock).not.toHaveBeenCalled();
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
