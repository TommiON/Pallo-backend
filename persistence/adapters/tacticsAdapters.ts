import { EntityManager, Repository } from "typeorm";

import appDataSource from "../datasource/datasource";
import Tactics from "../../domainCore/Tactics";
import { MatchSide } from "../../domainCore/Match";
import { MatchTactics, TacticsStorePort, TacticsTransactionPort } from "../../dataAccess/ports/tacticsPorts";
import { TacticsEntity, TacticsEntityData } from "../entities/TacticsEntity";
import { TacticsLineupSlotEntity } from "../entities/TacticsLineupSlotEntity";
import { fromTacticsEntity, toTacticsEntityData } from "../mappers/tacticsMapper";
import { tacticsRepository } from "../repositories/repositories";

const createTacticsStoreFromRepository = (repository: Repository<TacticsEntityData>): TacticsStorePort => ({
    saveForMatch: async (matchId: number, side: MatchSide, tactics: Tactics): Promise<Tactics> => {
        return repository.manager.transaction(async (manager) => {
            const tacticsRepository = manager.getRepository(TacticsEntity);
            const slotRepository = manager.getRepository(TacticsLineupSlotEntity);
            const { lineupSlots, ...entityData } = toTacticsEntityData(tactics, side);

            if (tactics.id !== undefined) {
                const existing = await tacticsRepository.findOne({
                    where: { id: tactics.id, matchId, side },
                    lock: { mode: "pessimistic_write" },
                });
                if (!existing) {
                    throw new Error(`Tactics ${tactics.id} not found for match ${matchId} on side ${side}.`);
                }
            }

            const savedEntity = await tacticsRepository.save({ ...entityData, matchId });
            if (savedEntity.id === undefined || !lineupSlots) {
                throw new Error("Cannot save tactics without an id and lineup slots.");
            }
            const tacticsId = savedEntity.id;
            await slotRepository.delete({ tacticsId });
            const savedSlots = lineupSlots.map(slot => ({ ...slot, tacticsId }));
            await slotRepository.insert(savedSlots);

            return fromTacticsEntity({ ...savedEntity, lineupSlots: savedSlots });
        });
    },

    findById: async (id: number): Promise<Tactics | null> => {
        const entity = await repository.findOne({
            where: { id },
            relations: { lineupSlots: true }
        });

        return entity ? fromTacticsEntity(entity) : null;
    },

    findByMatchIdAndSide: async (matchId: number, side: MatchSide): Promise<Tactics | null> => {
        const entity = await repository.findOne({
            where: { matchId, side },
            relations: { lineupSlots: true }
        });

        return entity ? fromTacticsEntity(entity) : null;
    },

    findByMatchId: async (matchId: number): Promise<MatchTactics> => {
        const entities = await repository.find({
            where: { matchId },
            relations: { lineupSlots: true }
        });

        const tactics: MatchTactics = { homeTactics: null, awayTactics: null };
        for (const entity of entities) {
            if (entity.side === "home") {
                tactics.homeTactics = fromTacticsEntity(entity);
            } else if (entity.side === "away") {
                tactics.awayTactics = fromTacticsEntity(entity);
            } else {
                throw new Error(`Invalid tactics side for match ${matchId}: ${entity.side}.`);
            }
        }
        return tactics;
    },

    lockForMatch: async (matchId: number, side: MatchSide): Promise<void> => {
        await repository.update({ matchId, side }, { locked: true });
    }
});

export const defaultTacticsStorePort: TacticsStorePort = createTacticsStoreFromRepository(tacticsRepository);

export const defaultTacticsTransactionPort: TacticsTransactionPort = {
    runInTransaction: async <T>(operation: (store: TacticsStorePort) => Promise<T>): Promise<T> => {
        return appDataSource.transaction(async (manager: EntityManager) => {
            const transactionalRepository = manager.getRepository<TacticsEntityData>(TacticsEntity);
            const transactionalStore = createTacticsStoreFromRepository(transactionalRepository);
            return operation(transactionalStore);
        });
    }
};
