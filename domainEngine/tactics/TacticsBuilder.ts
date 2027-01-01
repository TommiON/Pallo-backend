import Tactics from "../../domainCore/Tactics";
import { findMatchById } from "../../dataAccess/matchService";
import { DomainEngineError } from "../DomainEngineError";

/*
Tactics voi olla valmis tai osavaiheeessa, TacticsBuilder hallinnoi tätä.
- adequate: riittää
- complete: ei lisättävää

- sisään tulee uusi ehdotus, täällä haetaan kannasta olemassaoleva aiempi taktiikka jos löytyy, ottelu, paleejat -> validointia

*/

export const configureTactics = async (
    matchId: number, 
    clubId: number,
    ): Promise<Tactics> => {
    // validate
    await validateMatchStatusAndAuthorization(matchId, clubId);

 
    // placeholding..
    return newVersion;
}

const validateMatchStatusAndAuthorization = async (matchId: number, clubId: number) => {
    const match = await findMatchById(matchId);

    if (!match) {
        throw new DomainEngineError(DomainEngineError.MATCH_NOT_FOUND);
    } else if (match.homeClub.id !== clubId && match.awayClub.id !== clubId) {
        throw new DomainEngineError(DomainEngineError.MATCH_UNAUTHORIZED);
    } else if (match.finished) {
        throw new DomainEngineError(DomainEngineError.MATCH_ALREADY_PLAYED);
    }
}