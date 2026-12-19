import MatchEvent from "../../../domainCore/MatchEvent";
import { MatchResolverFilter, MatchResolverFilterResult, } from "../MatchResolverFilter";
import { getRandomNumberInRange, getRandomElement } from "../../../domainCore/domainUtils";
import { getALegalMinuteForEvent } from "../utils/matchResolverUtils";

// creates random dummy events (just goals for now)
class DummyEventFilter extends MatchResolverFilter {
    protected readonly filterId = 'dummyEvent';
    
    protected process(input: MatchResolverFilterResult): MatchResolverFilterResult {
        const matchEvents: MatchEvent[] = [...input.matchEvents];

        for (let i = 0; i < 3; i++) {
            const goalScored = getRandomElement([true, false], [5,95]);
        
            if (goalScored) {
                const homeOrAway = getRandomElement(['home', 'away']);

                const newEvent = new MatchEvent(
                    'shot',
                    'goal',
                    getALegalMinuteForEvent({
                        ...input,
                        matchEvents,
                    }),
                    homeOrAway
                );

                newEvent.logMutatingFilter(this.filterId);

                matchEvents.push(
                    newEvent
                );
            }
        }

        return {
            ...input,
            matchEvents,
        };
    }
}

export default DummyEventFilter;