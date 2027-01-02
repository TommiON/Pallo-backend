import Tactics, { Formation, MasterTactic, Position } from "../../domainCore/Tactics";

/**
 * Tactics can be submitted piecemeal; the only required field is the matchId.
 */
export type SubmitTacticsRequest = {
    matchId: number;
    formation?: Formation;
    masterTactic?: MasterTactic;
    lineupPicks?: PlayerSubmission[];
};

type PlayerSubmission = {
    playerId: number;
    position: Position;
}

export type SubmitTacticsResponse = {
    updatedTactics: Tactics;
};