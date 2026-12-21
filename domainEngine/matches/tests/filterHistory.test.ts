import Club from "../../../domainCore/Club";
import Match from "../../../domainCore/Match";
import MatchEvent from "../../../domainCore/MatchEvent";
import MatchNature from "../../../domainCore/MatchNature";
import Tactics from "../../../domainCore/Tactics";
import * as domainUtils from "../../../domainCore/domainUtils";
import DummyEventFilter from "../dummyFilters/DummyEventFilter";
import DummyIntensityFilter from "../dummyFilters/DummyIntensityFilter";
import DummyPossessionFilter from "../dummyFilters/DummyPossessionFilter";
import { MatchResolverFilterResult } from "../MatchResolverFilter";

const createInput = (matchEvents: MatchEvent[] = []): MatchResolverFilterResult => ({
    homeTactics: new Tactics(1, "home"),
    homePlayers: [],
    awayTactics: new Tactics(1, "away"),
    awayPlayers: [],
    currentMatchNature: MatchNature.createInitial(new Match(new Club("Home"), new Club("Away"), 1), 0),
    previousMatchNatures: [],
    matchEvents,
});

describe("dummy filter history", () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it("logs intensity and possession filters only when they change the current phase", () => {
        const input = createInput();
        const random = jest.spyOn(domainUtils, "getRandomElement");
        const intensityFilter = new DummyIntensityFilter();
        const possessionFilter = new DummyPossessionFilter();

        random.mockReturnValue("decreased");
        intensityFilter.apply(input);
        random.mockReturnValue("superincreased");
        intensityFilter.apply(input);
        random.mockReturnValue("increased");
        intensityFilter.apply(input);
        random.mockReturnValue("homeDominance");
        possessionFilter.apply(input);
        random.mockReturnValue("noChange");
        possessionFilter.apply(input);

        expect(input.currentMatchNature.mutatingFilters).toEqual(["dummyIntensity", "dummyPossession"]);
    });

    it("does not log possession changes that are capped", () => {
        const input = createInput();
        for (let i = 0; i < 5; i++) {
            input.currentMatchNature.pushForPossession("midfield", true);
        }
        expect(input.currentMatchNature.homePossession.get("midfield")).toBeGreaterThan(0.8);
        jest.spyOn(domainUtils, "getRandomElement").mockReturnValue("homeDominance");

        new DummyPossessionFilter().apply(input);

        expect(input.currentMatchNature.mutatingFilters).toEqual([]);
    });

    it("logs the creating filter on new events without changing earlier events", () => {
        const previousEvent = new MatchEvent("foul", "foul", 1, "away");
        previousEvent.logMutatingFilter("earlier");
        const input = createInput([previousEvent]);
        jest.spyOn(domainUtils, "getRandomElement")
            .mockReturnValueOnce(true)
            .mockReturnValueOnce("home")
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(false);
        jest.spyOn(domainUtils, "getRandomNumberInRange").mockReturnValue(3);

        const output = new DummyEventFilter().apply(input);

        expect(output.matchEvents).toHaveLength(2);
        expect(previousEvent.mutatingFilters).toEqual(["earlier"]);
        expect(output.matchEvents[1].mutatingFilters).toEqual(["dummyEvent"]);
        expect(input.matchEvents).toHaveLength(1);
    });

    it("does not add filter history when no event is created", () => {
        const previousEvent = new MatchEvent("shot", "goal", 1, "home");
        previousEvent.logMutatingFilter("earlier");
        const input = createInput([previousEvent]);
        jest.spyOn(domainUtils, "getRandomElement").mockReturnValue(false);

        const output = new DummyEventFilter().apply(input);

        expect(output.matchEvents).toEqual([previousEvent]);
        expect(previousEvent.mutatingFilters).toEqual(["earlier"]);
    });
});
