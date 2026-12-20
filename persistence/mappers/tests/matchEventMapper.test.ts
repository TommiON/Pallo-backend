import MatchEvent from "../../../domainCore/MatchEvent";
import { fromMatchEventEntity, toMatchEventEntityData } from "../matchEventMapper";

describe("matchEventMapper filter history", () => {
    it("round-trips filter history in order, including repeated filters", () => {
        const event = new MatchEvent("shot", "goal", 10, "home");
        expect(event.mutatingFilters).toEqual([]);
        event.logMutatingFilter("creation");
        event.logMutatingFilter("adjustment");
        event.logMutatingFilter("creation");

        const entity = toMatchEventEntityData(event);
        expect(entity.mutatingFilters).toBe("creation;adjustment;creation");
        expect(fromMatchEventEntity(entity).mutatingFilters).toEqual(["creation", "adjustment", "creation"]);
    });

    it.each(["", null])("restores empty filter history from %p", (value) => {
        const entity = toMatchEventEntityData(new MatchEvent("shot", "goal", 10, "home"));
        expect(entity.mutatingFilters).toBe("");

        Object.assign(entity, { mutatingFilters: value });
        expect(fromMatchEventEntity(entity).mutatingFilters).toEqual([]);
    });
});
