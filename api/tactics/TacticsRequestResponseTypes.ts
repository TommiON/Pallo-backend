import { Formation, MasterTactic } from "../../domainCore/Tactics";

/**
 * Tactics can be submitted piecemeal; the only required field is the matchId.
 */
export type SubmitTacticsRequest = {
    matchId: number;
    formation?: Formation;
    masterTactic?: MasterTactic;
};