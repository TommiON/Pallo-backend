import { RequestHandler } from "express";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { MatchReportByIdRequest } from "./MatchRequestAndResponseTypes";

export const getMatchReportByIdValidator: RequestHandler<MatchReportByIdRequest> = (req, res, next) => {
    let errors: ValidationError[] = [];

    const id = Number.parseInt(req.params.id);

    if (isNaN(id)) {
        errors.push({ error: 'NON_NUMERIC_IDS', message: '' });
    } else if (!id) {
        errors.push({ error: 'MISSING_PARAMETERS', message: '' });
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
};