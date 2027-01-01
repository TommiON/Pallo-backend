import { RequestHandler } from "express";
import { SubmitTacticsRequest } from "./TacticsRequestResponseTypes";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { isFormation, isMasterTactic } from "../../domainCore/Tactics";

// Design: osittaiset submitit mahdollisia, miten validaattori tietää mitä on jo? (Esim. formation tarvitaan jos lähetetään pelaajia)
// Pitääkö itse asiassa noutaa mahd. olemassaoleva, ja kuka ja missä tämän tekee? Heti tämän alussa?
// Voisiko olla että tämä validoi ilmeisen pintatason (parametrit ja niiden tyypit) ja domain-hommat jotenkin muuten?

export const submitTacticsRequestValidator: RequestHandler<any, any, SubmitTacticsRequest> = async (req, res, next) => {
    const errors: ValidationError[] = [];
    
    if (!req.body.matchId) {
        errors.push({ error: 'MISSING_PARAMETERS', message: 'matchId' });
    } else if (typeof req.body.matchId !== 'number') {
        errors.push({ error: 'NON_NUMERIC_IDS', message: 'matchId' });
    }

    // samoin varmaan nämä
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