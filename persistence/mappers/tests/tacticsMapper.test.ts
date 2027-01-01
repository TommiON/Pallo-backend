import Player from "../../../domainCore/Player";
import Tactics from "../../../domainCore/Tactics";
import { TacticsEntityData } from "../../entities/TacticsEntity";
import { TacticsLineupSlotEntityData } from "../../entities/TacticsLineupSlotEntity";
import { fromTacticsEntity, toTacticsEntityData } from "../tacticsMapper";

describe("tacticsMapper", () => {
    it("serializes lineup slots in order with player ids", () => {
        const tactics = new Tactics(44, "3-5-2", "Direct");
        tactics.id = 44;
        tactics.version = 7;

        const players = Array.from({ length: 11 }, (_, index) => {
            const player = new Player();
            player.id = index + 100;
            return player;
        });

        tactics.setLineup(players);

        const entity = toTacticsEntityData(tactics, "away");

        expect(entity.id).toBe(44);
        expect(entity.side).toBe("away");
        expect(entity.version).toBe(7);
        expect(entity.formation).toBe("3-5-2");
        expect(entity.masterTactic).toBe("Direct");
        expect(entity.lineupSlots).toHaveLength(11);
        expect(entity.lineupSlots?.[0]).toMatchObject({
            tacticsId: 44,
            slotIndex: 0,
            position: "goalkeeper",
            playerId: 100,
        });
        expect(entity.lineupSlots?.[7]).toMatchObject({
            tacticsId: 44,
            slotIndex: 7,
            position: "midfielder_center",
            playerId: 107,
        });
    });

    it("restores tactics and sorts lineup slots by slot index", () => {
        const lineupSlots: TacticsLineupSlotEntityData[] = [
            { tacticsId: 12, slotIndex: 2, position: "center_back_center", playerId: 202 },
            { tacticsId: 12, slotIndex: 0, position: "goalkeeper", playerId: 200 },
            { tacticsId: 12, slotIndex: 1, position: "center_back_left", playerId: null },
            { tacticsId: 12, slotIndex: 3, position: "center_back_right", playerId: 203 },
            { tacticsId: 12, slotIndex: 4, position: "midfielder_left", playerId: 204 },
            { tacticsId: 12, slotIndex: 5, position: "midfielder_right", playerId: 205 },
            { tacticsId: 12, slotIndex: 6, position: "midfielder_center_left", playerId: 206 },
            { tacticsId: 12, slotIndex: 7, position: "midfielder_center", playerId: 207 },
            { tacticsId: 12, slotIndex: 8, position: "midfielder_center_right", playerId: 208 },
            { tacticsId: 12, slotIndex: 9, position: "forward_left", playerId: 209 },
            { tacticsId: 12, slotIndex: 10, position: "forward_right", playerId: 210 },
        ];

        const entity: TacticsEntityData = {
            id: 12,
            side: "away",
            version: 5,
            formation: "3-5-2",
            masterTactic: "Balanced",
            lineupSlots,
        };

        const tactics = fromTacticsEntity(entity);

        expect(tactics.id).toBe(12);
        expect(tactics).not.toHaveProperty("side");
        expect(tactics.version).toBe(5);
        expect(tactics.formation).toBe("3-5-2");
        expect(tactics.masterTactic).toBe("Balanced");
        expect(tactics.lineup).toHaveLength(11);
        expect(tactics.lineup[0].position).toBe("goalkeeper");
        expect(tactics.lineup[0].player?.id).toBe(200);
        expect(tactics.lineup[1].position).toBe("center_back_left");
        expect(tactics.lineup[1].player).toBeNull();
        expect(tactics.lineup[2].position).toBe("center_back_center");
        expect(tactics.lineup[3].position).toBe("center_back_right");
        expect(tactics.lineup[6].position).toBe("midfielder_center_left");
        expect(tactics.lineup[7].position).toBe("midfielder_center");
        expect(tactics.lineup[8].position).toBe("midfielder_center_right");
        expect(tactics.lineup[10].player?.id).toBe(210);
    });
});