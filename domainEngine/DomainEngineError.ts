export class DomainEngineError extends Error {
    static MATCH_NOT_FOUND = 'MATCH_NOT_FOUND';
    static MATCH_UNAUTHORIZED = 'MATCH_UNAUTHORIZED';
    static MATCH_ALREADY_PLAYED = 'MATCH_ALREADY_PLAYED';
    static TACTICS_LOCKED = 'TACTICS_LOCKED';
    static PLAYER_UNAUTHORIZED = 'PLAYER_UNAUTHORIZED';

    constructor(message: string) {
        super(message);
        this.name = 'DomainEngineError';
    }
}