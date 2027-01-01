import express, {Request, Response} from 'express';
import { authValidator } from '../authValidator';
import { submitTacticsRequestValidator } from './tacticsRequestValidator';
import { ApiResponse, sendSuccessResponse, sendErrorResponse } from '../ApiResponse';
import { submitTactics } from '../../controllers/submitTactics';
import Tactics from '../../domainCore/Tactics';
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
    
    const result = await submitTactics(matchId, clubId, lineupPicks, formation, masterTactic);
    if (result.error) {
        // DomainErrorin käsittely?
        res.status(400).json(sendErrorResponse([{ error: 'INTERNAL_SERVER_ERROR', message: '' }]));
    } else {
        res.status(200).json(sendSuccessResponse({ updatedTactics: result.updatedTactics }));
    }
});


export default tacticsRouter;