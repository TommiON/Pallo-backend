import { RequestHandler } from "express";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { LoginRequest } from "./LoginRequestResponseTypes";
import { authenticateLogin } from "../../controllers/authenticateLogin";

export const loginRequestValidator: RequestHandler<any, any, LoginRequest> = async (req, res, next) => {
    const errors: ValidationError[] = [];

    if (!req.body.clubName || !req.body.password) {
        errors.push({ error: 'MISSING_PARAMETERS', message: '' });
    } else if (typeof req.body.clubName !== 'string' || typeof req.body.password !== 'string') {
        errors.push({ error: 'MALFORMATTED_PARAMETERS', message: '' });
    } else {
        const authenticationResult = await authenticateLogin(req.body.clubName, req.body.password);

        if (!authenticationResult.usernameFound) {
            errors.push({ error: 'CLUBNAME_NOT_FOUND', message: '' });
        } else if (!authenticationResult.passwordMatches) {
            errors.push({ error: 'PASSWORD_DOES_NOT_MATCH', message: '' });
        } else {
            // success: send clubId further down then chain for token generation
            res.locals.authenticatedClubId = authenticationResult.authenticatedClubId;
        }
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
}