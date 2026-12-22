import express, {Request, Response} from 'express';
import { authValidator } from '../authValidator';
import { submitTacticsRequestValidator } from './tacticsRequestValidator';
import Tactics from '../../domainCore/Tactics';

const baseUrl = '/api/tactics';
const tacticsRouter = express.Router();

// POST tactics for a match
tacticsRouter.post(`${baseUrl}`, 
        authValidator,
        submitTacticsRequestValidator,
        (req: Request, res: Response) => {
    console.log('*** ', res.locals.authenticatedUser)
    res.status(200).json({ message: 'Tactics submitted successfully' });
});


export default tacticsRouter;