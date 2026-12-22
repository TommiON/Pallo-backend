import express from "express";
import cors from "cors";

import environment from "./environment";
import appDataSource from "./persistence/datasource/datasource";

import healthCheckRouter from "./api/healthCheck/healthCheckRoutes";
import playerRouter from "./api/player/playerRoutes";
import clubRouter from "./api/club/clubRoutes";
import loginRouter from "./api/login/loginRoutes";
import timeRouter from "./api/time/timeRoutes";
import leagueRouter from "./api/league/leagueRoutes";
import matchRouter from "./api/match/matchRoutes";
import tacticsRouter from "./api/tactics/tacticsRoutes";

import { configureAuthService } from "./dataAccess/authService";
import { configureClubService } from "./dataAccess/clubService";
import { configureLeagueService } from "./dataAccess/leagueService";
import { configurePlayerService } from "./dataAccess/playerService";
import { configureTimeService } from "./dataAccess/timeService";
import { configureMatchService } from "./dataAccess/matchService";
import { configureMatchEventService } from "./dataAccess/matchEventService";
import { configureStandingService } from "./dataAccess/standingService";
import { configureMatchNatureService } from "./dataAccess/matchNatureService";
import { configureTacticsService } from "./dataAccess/tacticsService";

import { defaultAuthStorePort } from "./persistence/adapters/authAdapters";
import { defaultClubEventsPort, defaultClubStorePort, defaultClubTransactionPort } from "./persistence/adapters/clubAdapters";
import { defaultLeagueStorePort, defaultLeagueTransactionPort } from "./persistence/adapters/leagueAdapters";
import { defaultPlayerStorePort } from "./persistence/adapters/playerAdapters";
import { defaultTimeEventsPort, defaultTimeStorePort, defaultTimeTransactionPort } from "./persistence/adapters/timeAdapters";
import { defaultMatchStorePort, defaultMatchTransactionPort } from "./persistence/adapters/matchAdapters";
import { defaultMatchEventStorePort, defaultMatchEventTransactionPort } from "./persistence/adapters/matchEventAdapters";
import { defaultStandingStorePort } from "./persistence/adapters/standingAdapters";
import { defaultTacticsStorePort, defaultTacticsTransactionPort } from "./persistence/adapters/tacticsAdapters";
import { defaultMatchNatureStorePort, defaultMatchNatureTransactionPort } from "./persistence/adapters/matchNatureAdapters";

import { initializeScheduler, startScheduler } from "./scheduler/scheduler";

const app = express();

app.use(express.json());
app.use(cors());

app.use(healthCheckRouter);
app.use(loginRouter);
app.use(playerRouter);
app.use(clubRouter);
app.use(timeRouter);
app.use(leagueRouter);
app.use(matchRouter);
app.use(tacticsRouter);

const start = async () => {
    try {
        await appDataSource.initialize();

        configureAuthService({ authStore: defaultAuthStorePort });
        configureClubService({ clubStore: defaultClubStorePort, clubTransaction: defaultClubTransactionPort, clubEvents: defaultClubEventsPort });
        configureLeagueService({ leagueStore: defaultLeagueStorePort, leagueTransaction: defaultLeagueTransactionPort });
        configurePlayerService({ playerStore: defaultPlayerStorePort });
        configureTimeService({ timeStore: defaultTimeStorePort, timeTransaction: defaultTimeTransactionPort, timeEvents: defaultTimeEventsPort });
        configureMatchService({ matchStore: defaultMatchStorePort, matchTransaction: defaultMatchTransactionPort });
        configureMatchEventService({ matchEventStore: defaultMatchEventStorePort, matchEventTransaction: defaultMatchEventTransactionPort });
        configureStandingService({ standingStore: defaultStandingStorePort });
        configureMatchNatureService({ matchNatureStore: defaultMatchNatureStorePort, matchNatureTransaction: defaultMatchNatureTransactionPort });
        configureTacticsService({ tacticsStore: defaultTacticsStorePort, tacticsTransaction: defaultTacticsTransactionPort });  
        configureMatchEventService({ matchEventStore: defaultMatchEventStorePort, matchEventTransaction: defaultMatchEventTransactionPort });
        configureStandingService({ standingStore: defaultStandingStorePort });
        configureMatchNatureService({ matchNatureStore: defaultMatchNatureStorePort, matchNatureTransaction: defaultMatchNatureTransactionPort });
        
        await initializeScheduler();
        startScheduler();
        
        app.listen(environment.port);
        
        console.log(`Sovellus käynnissä, kuuntelee porttia ${environment.port}.`);
    } catch (error) {
        console.error('Virhe sovelluksen käynnistyksessä:', error)
    }
}

start();