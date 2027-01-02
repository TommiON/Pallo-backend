import express, {Request, Response} from 'express';
import { authValidator } from '../authValidator';
import { submitTacticsRequestValidator } from './tacticsRequestValidator';
import { ApiResponse, sendSuccessResponse, sendErrorResponse } from '../ApiResponse';
import { mapDomainEngineError } from '../ApiError';
import { submitTactics } from '../../controllers/submitTactics';
import { SubmitTacticsRequest, SubmitTacticsResponse } from './TacticsRequestResponseTypes';

const baseUrl = '/api/tactics';
const tacticsRouter = express.Router();

// POST tactics for a match
tacticsRouter.post(`${baseUrl}`, 
        authValidator,
        submitTacticsRequestValidator,
        async (req: Request<any, any, SubmitTacticsRequest>, res: Response<ApiResponse<SubmitTacticsResponse>>) => {

    const { matchId, formation, masterTactic, lineupPicks } = req.body;
    const clubId = res.locals.authenticatedUser.clubId;
    
    try {
        const result = await submitTactics(matchId, clubId, lineupPicks, formation, masterTactic);

        if (result.error) {
            const mapped = mapDomainEngineError(result.error);
            res.status(mapped.status).json(sendErrorResponse(mapped.errors));
            return;
        }

        res.status(200).json(sendSuccessResponse({ updatedTactics: result.updatedTactics }));
    } catch (error) {
        console.error('Failed to submit tactics:', error);
        res.status(500).json(sendErrorResponse([{ error: 'INTERNAL_SERVER_ERROR', message: '' }]));
    }
});


export default tacticsRouter;