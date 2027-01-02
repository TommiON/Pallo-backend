import { DataSource, EntitySchema } from "typeorm";
import Player from "../../../domainCore/Player";
import Tactics from "../../../domainCore/Tactics";
import { TacticsEntity } from "../../entities/TacticsEntity";
import { TacticsLineupSlotEntity } from "../../entities/TacticsLineupSlotEntity";

const socket = process.env.TACTICS_TEST_DB_SOCKET;
const describeWithDatabase = socket ? describe : describe.skip;

describeWithDatabase("tactics persistence with PostgreSQL", () => {
    const schema = `tactics_test_${process.pid}_${Date.now()}`;
    const playerEntity = new EntitySchema<{ id: number }>({
        name: "player",
        columns: { id: { type: "int", primary: true } },
    });
    const dataSource = new DataSource({
        type: "postgres",
        host: socket,
        port: Number(process.env.TACTICS_TEST_DB_PORT ?? 55432),
        username: process.env.TACTICS_TEST_DB_USER ?? "tactics_test",
        database: process.env.TACTICS_TEST_DB_NAME ?? "postgres",
        schema,
        entities: [TacticsEntity, TacticsLineupSlotEntity, playerEntity],
    });
    let schemaCreated = false;
    let store: typeof import("../tacticsAdapters").defaultTacticsStorePort;
    let transaction: typeof import("../tacticsAdapters").defaultTacticsTransactionPort;

    beforeAll(async () => {
        await dataSource.initialize();
        await dataSource.query(`CREATE SCHEMA "${schema}"`);
        schemaCreated = true;
        await dataSource.synchronize();
        await dataSource.getRepository(playerEntity).insert([{ id: 1 }, { id: 2 }]);

        jest.doMock("../../datasource/datasource", () => ({ __esModule: true, default: dataSource }));
        jest.doMock("../../repositories/repositories", () => ({
            tacticsRepository: dataSource.getRepository(TacticsEntity),
        }));
        const adapters = await import("../tacticsAdapters");
        store = adapters.defaultTacticsStorePort;
        transaction = adapters.defaultTacticsTransactionPort;
    });

    afterAll(async () => {
        if (dataSource.isInitialized) {
            if (schemaCreated) {
                await dataSource.query(`DROP SCHEMA "${schema}" CASCADE`);
            }
            await dataSource.destroy();
        }
        jest.dontMock("../../datasource/datasource");
        jest.dontMock("../../repositories/repositories");
    });

    it("resaves and rearranges lineup slots atomically, rolling back a failed update", async () => {
        const initial = new Tactics(42);
        const firstPlayer = new Player();
        firstPlayer.id = 1;
        const secondPlayer = new Player();
        secondPlayer.id = 2;
        initial.setPlayerAtPosition("goalkeeper", firstPlayer);
        initial.setPlayerAtPosition("forward_left", secondPlayer);

        const created = await transaction.runInTransaction(tx => tx.saveForMatch(42, "home", initial));
        expect(created.id).toBeDefined();
        const resaved = await store.saveForMatch(42, "home", created);
        expect(resaved.id).toBe(created.id);

        resaved.setPlayerAtPosition("goalkeeper", secondPlayer);
        resaved.setPlayerAtPosition("forward_left", firstPlayer);
        resaved.setFormation("3-5-2");
        resaved.version = 1;
        await store.saveForMatch(42, "home", resaved);
        const updated = await store.findByMatchIdAndSide(42, "home");
        expect(updated?.lineup).toHaveLength(11);
        expect(updated?.formation).toBe("3-5-2");
        expect(updated?.lineup.find(slot => slot.position === "goalkeeper")?.player?.id).toBe(2);
        expect(updated?.lineup.find(slot => slot.position === "forward_left")?.player?.id).toBe(1);
        expect(updated?.version).toBe(1);

        const invalidPlayer = new Player();
        invalidPlayer.id = 999;
        resaved.setPlayerAtPosition("goalkeeper", invalidPlayer);
        resaved.version = 2;
        await expect(store.saveForMatch(42, "home", resaved)).rejects.toThrow();

        const afterFailure = await store.findByMatchIdAndSide(42, "home");
        expect(afterFailure?.version).toBe(1);
        expect(afterFailure?.formation).toBe("3-5-2");
        expect(afterFailure?.lineup).toHaveLength(11);
        expect(afterFailure?.lineup.find(slot => slot.position === "goalkeeper")?.player?.id).toBe(2);
    });
});
