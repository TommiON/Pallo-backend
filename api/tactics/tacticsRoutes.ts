import express, {Request, Response} from 'express';
import { authValidator } from '../authValidator';
import { submitTacticsRequestValidator } from './tacticsRequestValidator';
import { ApiResponse, sendSuccessResponse, sendErrorResponse } from '../ApiResponse';
import Tactics from '../../domainCore/Tactics';

const baseUrl = '/api/tactics';
const tacticsRouter = express.Router();

// POST tactics for a match
tacticsRouter.post(`${baseUrl}`, 
        authValidator,
        submitTacticsRequestValidator,
        (req: Request, res: Response) => {
    res.status(200).json(sendSuccessResponse({ message: 'Tactics submitted successfully' }));
});


export default tacticsRouter;