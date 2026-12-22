import express, {Request, Response} from 'express';
import { authValidator } from '../authValidator';
import Tactics from '../../domainCore/Tactics';

const baseUrl = '/api/tactics';
const tacticsRouter = express.Router();

// POST tactics for a match
tacticsRouter.post(`${baseUrl}`, 
        authValidator,
        (req: Request, res: Response) => {
    console.log('*** ', res.locals.authenticatedUser)
});


export default tacticsRouter;