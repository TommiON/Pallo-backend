import Tactics, { MasterTactic, Formation, Position, isFormation, isMasterTactic } from "../../domainCore/Tactics"
import { saveTactics } from "../../dataAccess/tacticsService";
import { findMatchById } from "../../dataAccess/matchService";
import { DomainEngineError } from "../DomainEngineError";
import { findPlayersByIds } from "../../dataAccess/playerService";
import { findTacticsForMatchId } from "../../dataAccess/tacticsService";
import Match from "../../domainCore/Match";

/*
Tactics voi olla valmis tai osavaiheeessa, TacticsBuilder hallinnoi tätä.
- adequate: riittää
- complete: ei lisättävää

- sisään tulee uusi ehdotus, täällä haetaan kannasta olemassaoleva aiempi taktiikka jos löytyy, ottelu, paleejat -> validointia

*/

export const configureTactics = async (matchId: number,  clubId: number, lineupPicks?: {playerId: number, position: Position}[],
    formation?: Formation,masterTactic?: MasterTactic): Promise<Tactics> => {

    const match = await findMatchById(matchId);
    await validateRequest(match, clubId, lineupPicks, formation, masterTactic);
        
    const homeSide: boolean = match!.homeClub.id === clubId;

    const currentVersion: Tactics | null = await getSavedTactics(match!, clubId, homeSide);

    const newVersion = new Tactics(match!.id!);

    homeSide ? await saveTactics(matchId, 'home', newVersion) : await saveTactics(matchId, 'away', newVersion);
 
    // placeholding..
    return newVersion!;
}

const getSavedTactics = async (match: Match, clubId: number, home: boolean): Promise<Tactics | null> => {
    const matchTactics = await findTacticsForMatchId(match.id!);
    return home ? matchTactics.homeTactics : matchTactics.awayTactics;
}

const validateRequest = async (match: Match | null, clubId: number, lineupPicks?: {playerId: number, position: Position}[], formation?: Formation,masterTactic?: MasterTactic) => {
    if (!match) {
        throw new DomainEngineError(DomainEngineError.MATCH_NOT_FOUND);
    } else if (match.homeClub.id !== clubId && match.awayClub.id !== clubId) {
        throw new DomainEngineError(DomainEngineError.MATCH_UNAUTHORIZED);
    } else if (match.finished) {
        throw new DomainEngineError(DomainEngineError.MATCH_ALREADY_PLAYED);
    }

    if (lineupPicks) {
        const playerIds = lineupPicks.map(pick => pick.playerId);
        const proposedLineupPlayers = await findPlayersByIds(playerIds, clubId);
        if (proposedLineupPlayers.othersPlayers.length > 0) {
            throw new DomainEngineError(
                DomainEngineError.PLAYER_UNAUTHORIZED,
                proposedLineupPlayers.othersPlayers.map(player => player.id).join(', ')
            );
        }
    }

    if (formation && !isFormation(formation)) {
        throw new DomainEngineError(DomainEngineError.FORMATION_INVALID);
    }

    if (masterTactic && !isMasterTactic(masterTactic)) {
        throw new DomainEngineError(DomainEngineError.MASTER_TACTIC_INVALID);
    }
    


}