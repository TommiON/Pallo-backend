import type { DomainEngineError, DomainEngineErrorCode } from "../domainEngine/DomainEngineError";

export type ApiError = {
    error: ValidationErrorCode | DomainEngineErrorCode;
    message?: string;
}

type ValidationErrorCode =
    // general
    'NOT_FOUND'                     |
    'MISSING_PARAMETERS'            |
    'MALFORMATTED_PARAMETERS'       |
    'NON_NUMERIC_IDS'               |
    'INTERNAL_SERVER_ERROR'         |

    // adding new user
    'CLUBNAME_INSUFFICIENT'         |
    'PASSWORD_INSUFFICIENT'         |
    'CLUBNAME_ALREADY_TAKEN'        |
    'PASSWORDS_DO_NOT_MATCH'        |
    
    // logging in
    'CLUBNAME_NOT_FOUND'            |
    'PASSWORD_DOES_NOT_MATCH'       |

    // JSONWebtoken validation
    'TOKEN_DOES_NOT_MATCH'          |
    'TOKEN_MISSING'                 |
    'TOKEN_MALFORMATTED'            |
    
    // authorization
    'UNAUTHORIZED'                  |
    'URL_PARAMETER_MALFORMATTED'    |
    
    // tactics submission
    'FORMATION_INVALID'             |
    'MATCH_ALREADY_PLAYED'          |
    'MASTER_TACTIC_INVALID';

const domainErrorResponses = {
    MATCH_NOT_FOUND: { status: 404, message: "Match not found." },
    MATCH_UNAUTHORIZED: { status: 403, message: "Match access denied." },
    MATCH_ALREADY_PLAYED: { status: 409, message: "Match already played." },
    TACTICS_LOCKED: { status: 409, message: "Tactics are locked." },
    PLAYER_UNAUTHORIZED: { status: 403, message: "Player selection is not permitted." },
} satisfies Record<DomainEngineErrorCode, { status: number; message: string }>;

export const mapDomainEngineError = (error: DomainEngineError): { status: number; errors: ApiError[] } => {
    const response = domainErrorResponses[error.code];

    return {
        status: response.status,
        errors: [{ error: error.code, message: response.message }],
    };
};