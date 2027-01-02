export const domainEngineErrorCodes = {
    MATCH_NOT_FOUND: 'MATCH_NOT_FOUND',
    MATCH_UNAUTHORIZED: 'MATCH_UNAUTHORIZED',
    MATCH_ALREADY_PLAYED: 'MATCH_ALREADY_PLAYED',
    TACTICS_LOCKED: 'TACTICS_LOCKED',
    PLAYER_UNAUTHORIZED: 'PLAYER_UNAUTHORIZED',
} as const;

export type DomainEngineErrorCode =
    typeof domainEngineErrorCodes[keyof typeof domainEngineErrorCodes];

export class DomainEngineError extends Error {
    static readonly MATCH_NOT_FOUND = domainEngineErrorCodes.MATCH_NOT_FOUND;
    static readonly MATCH_UNAUTHORIZED = domainEngineErrorCodes.MATCH_UNAUTHORIZED;
    static readonly MATCH_ALREADY_PLAYED = domainEngineErrorCodes.MATCH_ALREADY_PLAYED;
    static readonly TACTICS_LOCKED = domainEngineErrorCodes.TACTICS_LOCKED;
    static readonly PLAYER_UNAUTHORIZED = domainEngineErrorCodes.PLAYER_UNAUTHORIZED;

    constructor(public readonly code: DomainEngineErrorCode, message: string = code) {
        super(message);
        this.name = 'DomainEngineError';
    }
}