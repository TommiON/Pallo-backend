import Player from "../Player";
import Tactics, { FORMATIONS, isPositionInFormation } from "../Tactics";

const createPlayer = (id: number): Player => {
    const player = new Player();
    player.id = id;
    return player;
};

describe("Tactics lineup", () => {
    it.each(FORMATIONS)("creates 11 unique slots for formation %s", (formation) => {
        const tactics = new Tactics(1, "home", formation);

        expect(tactics.lineup).toHaveLength(11);
        expect(new Set(tactics.lineup.map(slot => slot.position)).size).toBe(11);
    });

    it("creates an empty lineup matching the formation slots", () => {
        const tactics = new Tactics(1, "home", "3-5-2");

        expect(tactics.lineup).toHaveLength(11);
        expect(tactics.lineup[0]).toEqual({ position: "goalkeeper", player: null });
        expect(tactics.lineup[1]).toEqual({ position: "center_back_left", player: null });
        expect(tactics.lineup[2]).toEqual({ position: "center_back_center", player: null });
        expect(tactics.lineup[3]).toEqual({ position: "center_back_right", player: null });
        expect(tactics.lineup[7]).toEqual({ position: "midfielder_center", player: null });
        expect(tactics.lineup[8]).toEqual({ position: "midfielder_center_right", player: null });
        expect(tactics.lineup[9]).toEqual({ position: "forward_left", player: null });
        expect(new Set(tactics.lineup.map(slot => slot.position)).size).toBe(11);
    });

    it("maps players onto unique formation positions in order", () => {
        const tactics = new Tactics(1, "home", "3-5-2");
        const players = Array.from({ length: 11 }, () => new Player());

        tactics.setLineup(players);

        expect(tactics.lineup).toHaveLength(11);
        expect(tactics.lineup[1].position).toBe("center_back_left");
        expect(tactics.lineup[2].position).toBe("center_back_center");
        expect(tactics.lineup[3].position).toBe("center_back_right");
        expect(tactics.lineup[4].position).toBe("midfielder_left");
        expect(tactics.lineup[7].position).toBe("midfielder_center");
        expect(tactics.lineup[8].position).toBe("midfielder_center_right");
        expect(tactics.lineup[9].position).toBe("forward_left");
        expect(tactics.lineup[10].player).toBe(players[10]);
    });

    it("supports partial assignment, replacement, and clearing by position", () => {
        const tactics = new Tactics(1, "home");
        const originalPlayer = createPlayer(1);
        const replacementPlayer = createPlayer(2);

        tactics.setPlayerAtPosition("goalkeeper", originalPlayer);
        tactics.setPlayerAtPosition("goalkeeper", replacementPlayer);

        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBe(replacementPlayer);
        expect(tactics.lineup.filter(slot => slot.player !== null)).toHaveLength(1);

        tactics.setPlayerAtPosition("goalkeeper", null);

        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBeNull();
    });

    it("moves an assigned player to an empty position", () => {
        const tactics = new Tactics(1, "home");
        const player = new Player();

        tactics.setPlayerAtPosition("goalkeeper", player);
        tactics.setPlayerAtPosition("forward_left", player);

        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBeNull();
        expect(tactics.lineup.find(slot => slot.position === "forward_left")?.player).toBe(player);
        expect(tactics.lineup.filter(slot => slot.player !== null)).toHaveLength(1);
    });

    it("matches players by id when moving into an occupied position", () => {
        const tactics = new Tactics(1, "home");
        const player = createPlayer(1);
        const samePlayer = createPlayer(1);
        const otherPlayer = createPlayer(2);
        const unaffectedPlayer = createPlayer(3);

        tactics.setPlayerAtPosition("goalkeeper", player);
        tactics.setPlayerAtPosition("forward_left", otherPlayer);
        tactics.setPlayerAtPosition("forward_right", unaffectedPlayer);
        tactics.setPlayerAtPosition("forward_left", samePlayer);

        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBeNull();
        expect(tactics.lineup.find(slot => slot.position === "forward_left")?.player).toBe(samePlayer);
        expect(tactics.lineup.find(slot => slot.position === "forward_right")?.player).toBe(unaffectedPlayer);
        expect(tactics.lineup.filter(slot => slot.player !== null)).toHaveLength(2);
    });

    it("does not remove an assigned player when the target position is invalid", () => {
        const tactics = new Tactics(1, "home", "4-4-2");
        const player = createPlayer(1);
        tactics.setPlayerAtPosition("goalkeeper", player);

        expect(() => tactics.setPlayerAtPosition("forward_center", player)).toThrow(
            "Position forward_center is not part of formation 4-4-2."
        );
        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBe(player);
    });

    it("rejects positions that are not in the current formation", () => {
        const tactics = new Tactics(1, "home", "4-4-2");

        expect(() => tactics.setPlayerAtPosition("forward_center", createPlayer(1))).toThrow(
            "Position forward_center is not part of formation 4-4-2."
        );
        expect(isPositionInFormation("4-4-2", "forward_center")).toBe(false);
    });

    it("changes formation while keeping assignments for positions shared by both formations", () => {
        const tactics = new Tactics(1, "home", "3-5-2");
        const goalkeeper = createPlayer(1);
        const leftForward = createPlayer(2);
        const centralMidfielder = createPlayer(3);

        tactics.setPlayerAtPosition("goalkeeper", goalkeeper);
        tactics.setPlayerAtPosition("forward_left", leftForward);
        tactics.setPlayerAtPosition("midfielder_center", centralMidfielder);
        tactics.setFormation("4-4-2");

        expect(tactics.formation).toBe("4-4-2");
        expect(tactics.lineup).toHaveLength(11);
        expect(tactics.lineup.find(slot => slot.position === "goalkeeper")?.player).toBe(goalkeeper);
        expect(tactics.lineup.find(slot => slot.position === "forward_left")).toMatchObject({
            player: leftForward,
        });
        expect(tactics.lineup.find(slot => slot.position === "midfielder_center")).toBeUndefined();
        expect(new Set(tactics.lineup.map(slot => slot.position)).size).toBe(11);
    });

    it("rejects changing the formation and players after tactics are locked", () => {
        const tactics = new Tactics(1, "home");
        tactics.lock();

        expect(() => tactics.setFormation("4-3-3")).toThrow("Cannot update a locked tactics set.");
        expect(() => tactics.setPlayerAtPosition("goalkeeper", createPlayer(1))).toThrow("Cannot update a locked tactics set.");
    });

    it("rejects a lineup with the wrong number of players", () => {
        const tactics = new Tactics(1, "home");

        expect(() => tactics.setLineup(Array.from({ length: 10 }, () => new Player()))).toThrow(
            "Expected 11 players for formation 4-4-2, got 10"
        );
    });

    it("tracks match ownership and lock state for match-scoped tactics", () => {
        const tactics = new Tactics(42, "home", "3-5-2", "Direct");

        expect(tactics.matchId).toBe(42);
        expect(tactics.side).toBe("home");
        expect(tactics.version).toBe(0);
        expect(tactics.locked).toBe(false);

        tactics.lock();

        expect(tactics.locked).toBe(true);
    });
});