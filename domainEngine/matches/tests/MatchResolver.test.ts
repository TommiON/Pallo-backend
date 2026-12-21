const createMatch = () => {
	const { default: Club } = require("../../../domainCore/Club") as {
		default: typeof import("../../../domainCore/Club").default;
	};
	const { default: Match } = require("../../../domainCore/Match") as {
		default: typeof import("../../../domainCore/Match").default;
	};

	const homeClub = new Club("Home Test Club");
	homeClub.id = 1;
	const awayClub = new Club("Away Test Club");
	awayClub.id = 2;
	const match = new Match(homeClub, awayClub, 1);
	match.id = 123;
	return match;
};

const loadResolveMatchWithDummyMode = (dummyMode: boolean, options?: {
	matchNatureFactory?: (match: unknown, minute: number) => { endMinute: number };
}) => {
	jest.resetModules();

	jest.doMock("../../../domainCore/domainProperties", () => ({
		...jest.requireActual("../../../domainCore/domainProperties"),
		GAME_DUMMY_MODE: dummyMode
	}));

	jest.doMock("../../../dataAccess/tacticsService", () => ({
		findTacticsForMatch: jest.fn(async (matchId: number, side: "home" | "away") => {
			const { default: Tactics } = require("../../../domainCore/Tactics") as typeof import("../../../domainCore/Tactics");
			return new Tactics(matchId, side);
		}),
	}));
	jest.doMock("../../../dataAccess/playerService", () => ({
		findPlayersByIds: jest.fn().mockResolvedValue({ ownPlayers: [], othersPlayers: [] }),
	}));

	if (options?.matchNatureFactory) {
		const createInitialMock = jest.fn().mockImplementation(options.matchNatureFactory);
		jest.doMock("../../../domainCore/MatchNature", () => ({
			__esModule: true,
			default: {
				createInitial: createInitialMock,
			},
		}));
	}

	const getRandomNumberInRangeMock = jest.fn();
	const getRandomElementMock = jest.fn();
	jest.doMock("../../../domainCore/domainUtils", () => ({
		...jest.requireActual("../../../domainCore/domainUtils"),
		getRandomNumberInRange: getRandomNumberInRangeMock,
		getRandomElement: getRandomElementMock,
	}));

	const { resolveMatch } = require("../MatchResolver") as typeof import("../MatchResolver");

	return { resolveMatch, getRandomNumberInRangeMock, getRandomElementMock };
};

describe("MatchResolver.resolveMatch", () => {
	let consoleLogSpy: jest.SpyInstance;

	beforeEach(() => {
		consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		consoleLogSpy.mockRestore();
		jest.resetModules();
		jest.clearAllMocks();
		jest.dontMock("../../../domainCore/domainProperties");
		jest.dontMock("../../../domainCore/domainUtils");
		jest.dontMock("../../../domainCore/MatchNature");
		jest.dontMock("../../../dataAccess/tacticsService");
		jest.dontMock("../../../dataAccess/playerService");
	});

	it("throws when a resolved phase does not advance time", async () => {
		const { resolveMatch } = loadResolveMatchWithDummyMode(false, {
			matchNatureFactory: (_match, minute) => ({ endMinute: minute })
		});
		const match = createMatch();

		await expect(resolveMatch(match)).rejects.toThrow("Match resolver phase did not advance time");
	});
});

