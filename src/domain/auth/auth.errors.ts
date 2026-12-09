export type AuthErrorCode =
    | 'INVALID_ACCESS_TOKEN'
    | 'INVALID_CREDENTIALS'
    | 'EMAIL_ALREADY_EXISTS'
    | 'INVALID_REFRESH_TOKEN'
    | 'SESSION_EXPIRED'
    | 'SESSION_REVOKED'
    | 'REFRESH_TOKEN_REUSED'

export class AuthError extends Error {
    constructor(
        public readonly code: AuthErrorCode,
        message: string
    ) {
        super(message);

        this.name = 'AuthError';
    }
}