import Match from "../../domainCore/Match";
import MatchEvent from "../../domainCore/MatchEvent";
import Tactics from "../../domainCore/Tactics";
import MatchNature from "../../domainCore/MatchNature";
import { MatchResolverFilter, MatchResolverFilterResult } from "./MatchResolverFilter";
import { GAME_DUMMY_MODE } from "../../domainCore/domainProperties";
import { dummyFilterChain } from "./FilterChainFactory";
import { findTacticsForMatch } from "../../dataAccess/tacticsService";
import { CachedPlayerInfo } from "./CachedPlayerInfo";
import { findPlayersByIds } from "../../dataAccess/playerService";

type MatchResolutionResult = {
    phases: MatchNature[];
    events: MatchEvent[];
};

const FULL_TIME_MINUTE = 90;
const TIME_COMPARISON_EPSILON = 1e-9;

export const resolveMatch = async (match: Match): Promise<MatchResolutionResult> => {
    const { homeTactics, awayTactics } = await getTactics(match);
    const homePlayers = await getAndCachePlayers(homeTactics, match.homeClub.id!);
    const awayPlayers = await getAndCachePlayers(awayTactics, match.awayClub.id!);

    if (GAME_DUMMY_MODE) {
        return playDummy(match, homeTactics, awayTactics, homePlayers, awayPlayers);
    } else {
        return play(match, homeTactics, awayTactics, homePlayers, awayPlayers);
    }
}

const play = (match: Match, homeTactics: Tactics, awayTactics: Tactics, homePlayers: CachedPlayerInfo[], awayPlayers: CachedPlayerInfo[]): MatchResolutionResult => {
    let minute = 0;
    let currentPhaseInMatch = MatchNature.createInitial(match, minute);

    while (minute < (FULL_TIME_MINUTE - TIME_COMPARISON_EPSILON)) {       
        // filter chain may alter the nextPhaseInMatch...

        // defensive checks that should not ever be triggered if MatchNature behaves, but just in case...
        if (currentPhaseInMatch.endMinute <= (minute + TIME_COMPARISON_EPSILON)) {
            throw new Error("Match resolver phase did not advance time");
        }

        if (currentPhaseInMatch.endMinute > (FULL_TIME_MINUTE + TIME_COMPARISON_EPSILON)) {
            throw new Error("Match resolver phase advanced beyond full time");
        }

        minute = currentPhaseInMatch.endMinute;

        if (minute < (FULL_TIME_MINUTE - TIME_COMPARISON_EPSILON)) {
            currentPhaseInMatch = MatchNature.createFromPrevious(currentPhaseInMatch);
        }
    }

    return {
        phases: [],
        events: []
    };
}

const playDummy = (match: Match, homeTactics: Tactics, awayTactics: Tactics, homePlayers: CachedPlayerInfo[], awayPlayers: CachedPlayerInfo[]): MatchResolutionResult => {
    let minute = 0;
    const previousMatchNatures: MatchNature[] = [];
    let matchEvents: MatchEvent[] = [];
    let currentMatchNature = MatchNature.createInitial(match, minute);

    const filterChainStartPoint: MatchResolverFilter = dummyFilterChain[0];

    while (minute < (FULL_TIME_MINUTE - TIME_COMPARISON_EPSILON)) {
        const matchState: MatchResolverFilterResult = {
            homeTactics,
            homePlayers,
            awayTactics,
            awayPlayers,
            currentMatchNature,
            previousMatchNatures,
            matchEvents,
        };

        const resolvedMatchState = filterChainStartPoint.apply(matchState);
        
        minute = resolvedMatchState.currentMatchNature.endMinute;
        matchEvents = [...resolvedMatchState.matchEvents];

        previousMatchNatures.push(resolvedMatchState.currentMatchNature);

        if (minute < (FULL_TIME_MINUTE - TIME_COMPARISON_EPSILON)) {
            currentMatchNature = MatchNature.createFromPrevious(resolvedMatchState.currentMatchNature);
        }
    }
   
    return {
        phases: previousMatchNatures,
        events: matchEvents
    }
}

const getTactics = async(match: Match): Promise<{ homeTactics: Tactics, awayTactics: Tactics }> => {
    if (!match.id) throw new Error("MatchResolver: yritetään hakea taktiikoita ottelulle jolla ei ole id:tä");

    let homeTactics = await findTacticsForMatch(match.id, "home");
    let awayTactics = await findTacticsForMatch(match.id, "away");

    // Alla oleva väliaikainen viritelmä kun Tactics ei vielä implementoitu loppuun; lopullisessa heitetään virhe

    if (!homeTactics) {
        homeTactics = new Tactics(match.id ?? 0, "home");
        // throw new Error("Home tactics not found for match " + match.id);
    }

    if (!awayTactics) {
        awayTactics = new Tactics(match.id ?? 0, "away");
        // throw new Error("Away tactics not found for match " + match.id);
    }

    return { homeTactics, awayTactics };
};

const getAndCachePlayers = async(tactics: Tactics, clubId: number): Promise<CachedPlayerInfo[]> => {
    const cachedPlayerInfos: CachedPlayerInfo[] = [];

    // Väliaikainen viritelmä, koska Tactics ei vielä valmis, lineupissa null-playereitä
    const nullPlayers = tactics.lineup.filter(lineupItem => !lineupItem.player);
    if (nullPlayers.length > 0) {
        return cachedPlayerInfos;
    }
    // Väliaikainen viritelmä päättyy

    const playerIds = tactics.lineup.map(lineupItem => lineupItem.player?.id!);
    // myöhemmin tähän concatataan myös vaihtopelaajat kun implementoitu se puoli
    const players = await findPlayersByIds(playerIds, clubId);
    
    players.ownPlayers.forEach(player => {
        cachedPlayerInfos.push(new CachedPlayerInfo(player));
    });

    return cachedPlayerInfos;
};


// Development utilities, used by "test" at /dev/MatchResolver.dev.test.ts 
export const matchResolverDev = {
    play,
    playDummy,
};
