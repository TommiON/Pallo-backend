import { RequestHandler } from "express";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { PlayersByIdsRequest } from "./PlayerRequestResponseTypes";

export const getPlayersByIdsRequestValidator: RequestHandler<any, any, PlayersByIdsRequest> = (req, res, next) => {
    const errors: ValidationError[] = [];

    if (!req.body.ids) {
        errors.push({ error: 'MISSING_PARAMETERS', message: '' });
    } else if (!Array.isArray(req.body.ids)) {
        errors.push({ error: 'MALFORMATTED_PARAMETERS', message: '' });
    } else if (!req.body.ids.every((id: any) => typeof id === 'number')) {
        errors.push({ error: 'NON_NUMERIC_IDS', message: '' });
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
}