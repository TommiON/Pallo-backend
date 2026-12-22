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
        errors.push('MISSING_PARAMETERS');
    } else if (typeof req.body.matchId !== 'number') {
        errors.push('NON_NUMERIC_IDS');
    }

    const targetMatch = await findMatchById(req.body.matchId);

    if (!targetMatch) {
        errors.push('NOT_FOUND');
    } else if (targetMatch.homeClub.id !== res.locals.authenticatedUser.clubId && targetMatch.awayClub.id !== res.locals.authenticatedUser.clubId) {
        errors.push('UNAUTHORIZED');
    } else if (targetMatch.finished) {
        errors.push('MATCH_ALREADY_PLAYED');
    }

    if (req.body.formation && !isFormation(req.body.formation)) {
        errors.push('FORMATION_INVALID');
    }
    if (req.body.masterTactic && !isMasterTactic(req.body.masterTactic)) {
        errors.push('MASTER_TACTIC_INVALID');
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
}