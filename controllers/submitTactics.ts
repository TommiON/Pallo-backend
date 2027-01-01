import Tactics from "../domainCore/Tactics";
import Match from "../domainCore/Match";
import { configureTactics } from "../domainEngine/tactics/TacticsBuilder";
import { DomainEngineError } from "../domainEngine/DomainEngineError";
import { Formation, MasterTactic, Position } from "../domainCore/Tactics";


export type SubmitTacticsResult = {
    updatedTactics?: Tactics;
    error: DomainEngineError;
};

// Creates a new or updates an existing Tactics for a given Match
export const submitTactics = async (
        forMatchId: number,
        byClubId: number,
        lineupPicks?: {playerId: number, position: Position}[],
        formation?: Formation,
        masterTactic?: MasterTactic) => {
    try {
        const updatedTactics = await configureTactics(forMatchId, byClubId, lineupPicks, formation, masterTactic);
        return { updatedTactics };
    } catch (error) {
        if (error instanceof DomainEngineError) {
            return { error };
        }

        throw error;
    }
}