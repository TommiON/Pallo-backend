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

    const newTactics = new Tactics(match!.id!);
    
    const previousTactics: Tactics | null = await getSavedTactics(match!, clubId, homeSide);
    if (previousTactics) {
        newTactics.id = previousTactics.id;
        newTactics.lineup = [...previousTactics.lineup];
        newTactics.formation = previousTactics.formation;
        newTactics.masterTactic = previousTactics.masterTactic;
        newTactics.adequate = previousTactics.adequate;
        newTactics.locked = previousTactics.locked;
        newTactics.complete = previousTactics.complete;
        newTactics.version = previousTactics.version;
    }

    if (formation) {
        // mietittävä vielä kuinka mahdollinen olemassaoleva lineup; Tacticsissa taisi olla jotain rakennettuna jo tähän liittyen
        newTactics.setFormation(formation);
    }

    if (masterTactic) {
        newTactics.masterTactic = masterTactic;
    }

    newTactics.adequate = isAdequate(newTactics);
    newTactics.complete = isComplete(newTactics);

    if (previousTactics) {
        newTactics.version += 1;
    }

    homeSide ? await saveTactics(matchId, 'home', newTactics) : await saveTactics(matchId, 'away', newTactics);
 
    return newTactics!;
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

const isAdequate = (tactics: Tactics): boolean => {
    return false;
}

const isComplete = (tactics: Tactics): boolean => {
    return false;
}