import Player from "./Player";

/* 
TACTICS: manages and contraints how the team is set up for a Match.
- Formation and lineup.
- Master tactic.
*/

export type Position =
    | 'goalkeeper'
    | 'fullback_left'
    | 'fullback_right'
    | 'center_back_center'
    | 'center_back_left'
    | 'center_back_right'
    | 'midfielder_left'
    | 'midfielder_right'
    | 'midfielder_center_left'
    | 'midfielder_center'
    | 'midfielder_center_right'
    | 'forward_center'
    | 'forward_left'
    | 'forward_right';

export const FORMATIONS = ['4-4-2', '4-3-3', '3-5-2', '5-3-2', '4-2-3-1', '3-4-3', '4-5-1'] as const;
export type Formation = typeof FORMATIONS[number];
// validation functionality for external use
export const isFormation = (value: unknown): value is Formation =>
    typeof value === "string" && FORMATIONS.some(formation => formation === value);

export type MatchSide = 'home' | 'away';

export type LineupSlot = {
    position: Position;
    player: Player | null;
};

export type Lineup = ReadonlyArray<LineupSlot>;

const groupings: Record<Formation, readonly Position[]> = {
    '4-4-2': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back_left', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center_left', 'midfielder_center_right', 'forward_left', 'forward_right'],
    '4-3-3': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back_left', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'forward_center', 'forward_left', 'forward_right'],
    '3-5-2': ['goalkeeper', 'center_back_left', 'center_back_center', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center_left', 'midfielder_center', 'midfielder_center_right', 'forward_left', 'forward_right'],
    '5-3-2': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back_left', 'center_back_center', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'forward_left', 'forward_right'],
    '4-2-3-1': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back_left', 'center_back_right', 'midfielder_center_left', 'midfielder_center', 'midfielder_center_right', 'midfielder_left', 'midfielder_right', 'forward_center'],
    '3-4-3': ['goalkeeper', 'center_back_left', 'center_back_center', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center_left', 'midfielder_center_right', 'forward_center', 'forward_left', 'forward_right'],
    '4-5-1': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back_left', 'center_back_right', 'midfielder_left', 'midfielder_right', 'midfielder_center_left', 'midfielder_center', 'midfielder_center_right', 'forward_center']
};

export const isPositionInFormation = (formation: Formation, value: unknown): value is Position =>
    typeof value === 'string' && groupings[formation].some(position => position === value);

const createEmptyLineup = (formation: Formation): LineupSlot[] => {
    return groupings[formation].map((position) => ({
        position,
        player: null,
    }));
};

const validateLineupPositions = (formation: Formation, lineup: ReadonlyArray<LineupSlot>): void => {
    const expectedPositions = groupings[formation];

    if (lineup.length !== expectedPositions.length) {
        throw new Error(`Expected ${expectedPositions.length} lineup slots for formation ${formation}, got ${lineup.length}`);
    }

    lineup.forEach((slot, index) => {
        if (slot.position !== expectedPositions[index]) {
            throw new Error(`Invalid lineup slot at index ${index} for formation ${formation}: expected ${expectedPositions[index]}, got ${slot.position}`);
        }

    });

    const assignedPlayers = lineup.flatMap(slot => slot.player ? [slot.player] : []);
    if (assignedPlayers.some((player, index) => assignedPlayers.findIndex(candidate =>
        candidate === player || (player.id !== undefined && candidate.id === player.id)
    ) !== index)) {
        throw new Error('A player cannot occupy more than one lineup position.');
    }
};

export const MASTER_TACTICS = ['Press_and_possess', 'Direct', 'Turtle_and_counter', 'Balanced'] as const;
export type MasterTactic = typeof MASTER_TACTICS[number];
// validation functionality for external use
export const isMasterTactic = (value: unknown): value is MasterTactic =>
    typeof value === "string" && MASTER_TACTICS.some(masterTactic => masterTactic === value);

export interface TacticsData {
    id?: number;
    matchId?: number;
    side?: MatchSide;
    version: number;
    formation: Formation;
    lineup: Lineup;
    masterTactic: MasterTactic;
    locked?: boolean;
    adequate?: boolean;
    complete?: boolean;
}

export default class Tactics implements TacticsData {
    public id?: number;
    public matchId: number;
    public side: MatchSide;
    public version: number;
    public formation: Formation;
    public lineup: LineupSlot[];
    public masterTactic: MasterTactic;
    public locked: boolean;
    public adequate: boolean;
    public complete: boolean;

    constructor(matchId: number, side: MatchSide, formation: Formation = '4-4-2', masterTactic: MasterTactic = 'Balanced') {
        this.matchId = matchId;
        this.side = side;
        this.version = 0;
        this.formation = formation;
        this.masterTactic = masterTactic;
        this.locked = false;
        this.adequate = false;
        this.complete = false;
        this.lineup = createEmptyLineup(this.formation);
    }

    public static restoreFromPersistence(data: TacticsData): Tactics {
        validateLineupPositions(data.formation, data.lineup);

        const tactics = new Tactics(data.matchId ?? 0, data.side ?? 'home', data.formation, data.masterTactic);
        tactics.id = data.id;
        tactics.version = data.version;
        tactics.locked = data.locked ?? false;
        tactics.adequate = data.adequate ?? false;
        tactics.complete = data.complete ?? false;
        tactics.lineup = data.lineup.map((slot) => ({ ...slot }));

        return tactics;
    }

    public lock(): void {
        this.locked = true;
    }

    public setFormation(formation: Formation): void {
        if (formation === this.formation) {
            return;
        }

        this.ensureUnlocked();

        const existingSlots = new Map(this.lineup.map(slot => [slot.position, slot]));
        this.formation = formation;
        this.lineup = createEmptyLineup(formation).map(slot => {
            const existingSlot = existingSlots.get(slot.position);
            return existingSlot ? { ...existingSlot } : slot;
        });
    }

    public setPlayerAtPosition(position: Position, player: Player | null): void {
        this.ensureUnlocked();
        this.getSlot(position);

        this.lineup = this.lineup.map(slot => {
            if (slot.position === position) {
                return { ...slot, player };
            }

            if (player && slot.player &&
                (slot.player === player || (player.id !== undefined && slot.player.id === player.id))) {
                return { ...slot, player: null };
            }

            return slot;
        });
    }

    public setLineup(players: Player[]): void {
        this.ensureUnlocked();

        const formationLineup = groupings[this.formation];

        if (players.length !== formationLineup.length) {
            throw new Error(`Expected ${formationLineup.length} players for formation ${this.formation}, got ${players.length}`);
        }

        const uniquePlayers = players.filter((player, index) => players.findIndex(candidate =>
            candidate === player || (player.id !== undefined && candidate.id === player.id)
        ) === index);
        if (uniquePlayers.length !== players.length) {
            throw new Error('A player cannot occupy more than one lineup position.');
        }

        this.lineup = formationLineup.map((position, index) => {
            const existingSlot = this.getSlot(position);
            return { ...existingSlot, player: players[index] };
        });
    }

    private getSlot(position: Position): LineupSlot {
        const slot = this.lineup.find(lineupSlot => lineupSlot.position === position);
        if (!slot) {
            throw new Error(`Position ${position} is not part of formation ${this.formation}.`);
        }

        return slot;
    }

    private ensureUnlocked(): void {
        if (this.locked) {
            throw new Error('Cannot update a locked tactics set.');
        }
    }

}