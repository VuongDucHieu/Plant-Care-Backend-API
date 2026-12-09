export interface RefreshToken {
    id: string;
    sessionId: string;
    parentTokenId: string | null;
    tokenHash: string;
    expiresAt: Date;
    consumedAt: Date | null;
    revokedAt: Date | null;
    revokedReason: string | null;
    createdAt: Date;
}

export interface AccessTokenClaims {
    userId: string;
    sessionId: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}