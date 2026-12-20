import { MatchResolverFilter, MatchResolverFilterResult } from "../MatchResolverFilter";
import { getRandomElement } from "../../../domainCore/domainUtils";

// randomly adjusts the intensity
class DummyIntensityFilter extends MatchResolverFilter {
    protected readonly filterId = 'dummyIntensity';
    
    protected process(input: MatchResolverFilterResult): MatchResolverFilterResult {
        const newIntensity = getRandomElement(['increased', 'superincreased', 'decreased', 'superdecreased', 'unchanged§']);
        const previousEndMinute = input.currentMatchNature.endMinute;

        if (newIntensity === 'increased') {
            input.currentMatchNature.intensityUp();
        } else if (newIntensity === 'superincreased') {
            input.currentMatchNature.intensityUp();
            input.currentMatchNature.intensityUp();
        } else if (newIntensity === 'decreased') {
            input.currentMatchNature.intensityDown();
        } else if (newIntensity === 'superdecreased') {
            input.currentMatchNature.intensityDown();
            input.currentMatchNature.intensityDown();
        }

        if (input.currentMatchNature.endMinute !== previousEndMinute) {
            input.currentMatchNature.logMutatingFilter(this.filterId);
        }

        return input;
    }
}

export default DummyIntensityFilter;