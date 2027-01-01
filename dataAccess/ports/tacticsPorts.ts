import Tactics from "../../domainCore/Tactics";
import { MatchSide } from "../../domainCore/Match";

export type MatchTactics = {
    homeTactics: Tactics | null;
    awayTactics: Tactics | null;
};

export interface TacticsStorePort {
    saveForMatch(matchId: number, side: MatchSide, tactics: Tactics): Promise<Tactics>;
    findById(id: number): Promise<Tactics | null>;
    findByMatchIdAndSide(matchId: number, side: MatchSide): Promise<Tactics | null>;
    findByMatchId(matchId: number): Promise<MatchTactics>;
    lockForMatch(matchId: number, side: MatchSide): Promise<void>;
}

export interface TacticsTransactionPort {
    runInTransaction<T>(operation: (store: TacticsStorePort) => Promise<T>): Promise<T>;
}