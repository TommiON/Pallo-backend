// matchId löytyy
// on lupa matchiin
// tactics-olion osat; saa olla vaillinainen, mutta osilla on varmaan riippuvuuksia?
// pelaaja-id:t

import { RequestHandler } from "express";
import { SubmitTacticsRequest } from "./TacticsRequestResponseTypes";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { findMatchById } from "../../dataAccess/matchService";
import { isFormation, isMasterTactic } from "../../domainCore/Tactics";

export const submitTacticsRequestValidator: RequestHandler<any, any, SubmitTacticsRequest> = async (req, res, next) => {
    const errors: ValidationError[] = [];
    
    if (!req.body.matchId) {
        errors.push({ error: 'MISSING_PARAMETERS', message: 'matchId' });
    } else if (typeof req.body.matchId !== 'number') {
        errors.push({ error: 'NON_NUMERIC_IDS', message: 'matchId' });
    }

    const targetMatch = await findMatchById(req.body.matchId);

    if (!targetMatch) {
        errors.push({ error: 'NOT_FOUND', message: `Match ID ${req.body.matchId}` });
    } else if (targetMatch.homeClub.id !== res.locals.authenticatedUser.clubId && targetMatch.awayClub.id !== res.locals.authenticatedUser.clubId) {
        errors.push({ error: 'UNAUTHORIZED', message: `Match ID ${req.body.matchId}` });
    } else if (req.body.matchId && targetMatch.finished) {
        errors.push({ error: 'MATCH_ALREADY_PLAYED', message: `Match ID ${req.body.matchId}` });
    }

    if (req.body.formation && !isFormation(req.body.formation)) {
        errors.push({ error: 'FORMATION_INVALID', message: '' });
    }
    if (req.body.masterTactic && !isMasterTactic(req.body.masterTactic)) {
        errors.push({ error: 'MASTER_TACTIC_INVALID', message: '' });
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
}