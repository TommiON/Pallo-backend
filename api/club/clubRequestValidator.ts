import { RequestHandler } from "express";
import { ValidationError } from "../ValidationError";
import { sendErrorResponse } from "../ApiResponse";
import { CreateClubRequest, ClubByIdRequest } from "./ClubRequestResponseTypes";
import { clubExistsForName } from "../../dataAccess/clubService";

export const createClubRequestValidator: RequestHandler<any, any, CreateClubRequest> = async (req, res, next) => {
    const errors: ValidationError[] = [];

    if (!req.body.name || !req.body.password || !req.body.passwordConfirmation) {
        errors.push({ error: 'MISSING_PARAMETERS', message: '' });
    } else if (typeof req.body.name !== 'string' || typeof req.body.password !== 'string' || typeof req.body.passwordConfirmation !== 'string') {
        errors.push({ error: 'MALFORMATTED_PARAMETERS', message: '' });
    }
    
    const nameTaken: boolean = await clubExistsForName(req.body.name);
    if (nameTaken) {
        errors.push({ error: 'CLUBNAME_ALREADY_TAKEN', message: '' });
    } else if (req.body.name.length < 6) {
        errors.push({ error: 'CLUBNAME_INSUFFICIENT', message: 'Has only ' + req.body.name.length + ' characters' });
    }
    
    if (req.body.password.length < 6) {
        errors.push({ error: 'PASSWORD_INSUFFICIENT', message: 'Has only ' + req.body.password.length + ' characters' });
    } else if (req.body.password !== req.body.passwordConfirmation) {
        errors.push({ error: 'PASSWORDS_DO_NOT_MATCH', message: '' });
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }
}

export const getClubByIdRequestValidator: RequestHandler<any, any, ClubByIdRequest> = (req, res, next) => {
    const errors: ValidationError[] = [];
    
    if (!req.body.id) {
        errors.push({ error: 'MISSING_PARAMETERS', message: '' });
    } else if (typeof req.body.id !== 'number') {
        errors.push({ error: 'MALFORMATTED_PARAMETERS', message: '' });
    }

    if (errors.length > 0) {
        res.status(400).json(sendErrorResponse(errors));
    } else {
        next();
    }   
}