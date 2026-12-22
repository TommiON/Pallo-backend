import Player from "./Player";

/* 
TACTICS: manages and contraints how the team is set up for a Match.
- Formation and lineup.
- Master tactic.
*/

export type Position = 'goalkeeper' | 'fullback_left' | 'fullback_right' | 'center_back' | 'wingback_left' | 'wingback_right' | 'midfielder_left' | 'midfielder_right' | 'midfielder_center' | 'forward_center' | 'forward_left' | 'forward_right';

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

const groupings: Record<Formation, Position[]> = {
    '4-4-2': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'midfielder_center', 'forward_center', 'forward_center'],
    '4-3-3': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'forward_center', 'forward_left', 'forward_right'],
    '3-5-2': ['goalkeeper', 'center_back', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'wingback_left', 'wingback_right', 'forward_center', 'forward_center'],
    '5-3-2': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'forward_center', 'forward_center'],
    '4-2-3-1': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back', 'center_back', 'midfielder_center', 'midfielder_center', 'midfielder_center', 'midfielder_left', 'midfielder_right', 'forward_center'],
    '3-4-3': ['goalkeeper', 'center_back', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'midfielder_center', 'forward_center', 'forward_left', 'forward_right'],
    '4-5-1': ['goalkeeper', 'fullback_left', 'fullback_right', 'center_back', 'center_back', 'midfielder_left', 'midfielder_right', 'midfielder_center', 'midfielder_center', 'midfielder_center', 'forward_center']
}

export const MASTER_TACTICS = ['Press_and_possess', 'Direct', 'Turtle_and_counter', 'Balanced'] as const;
export type MasterTactic = typeof MASTER_TACTICS[number];
// validation functionality for external use
export const isMasterTactic = (value: unknown): value is MasterTactic =>
    typeof value === "string" && MASTER_TACTICS.some(masterTactic => masterTactic === value);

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
};

export interface TacticsData {
    id?: number;
    matchId?: number;
    side?: MatchSide;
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
    public formation: Formation;
    public lineup: LineupSlot[];
    public masterTactic: MasterTactic;
    public locked: boolean;
    public adequate: boolean;
    public complete: boolean;

    constructor(matchId: number, side: MatchSide, formation: Formation = '4-4-2', masterTactic: MasterTactic = 'Balanced') {
        this.matchId = matchId;
        this.side = side;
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
        tactics.locked = data.locked ?? false;
        tactics.adequate = data.adequate ?? false;
        tactics.complete = data.complete ?? false;
        tactics.lineup = data.lineup.map((slot) => ({
            position: slot.position,
            player: slot.player,
        }));

        return tactics;
    }

    public lock(): void {
        this.locked = true;
    }

    public setLineup(players: Player[]): void {
        if (this.locked) {
            throw new Error('Cannot update a locked tactics set.');
        }

        const formationLineup = groupings[this.formation];

        if (players.length !== formationLineup.length) {
            throw new Error(`Expected ${formationLineup.length} players for formation ${this.formation}, got ${players.length}`);
        }

        this.lineup = formationLineup.map((position, index) => ({
            position,
            player: players[index],
        }));
    }

}