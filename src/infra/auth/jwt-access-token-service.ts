import { SignJWT, jwtVerify, errors } from 'jose';

import type {
    AccessTokenService,
} from '../../application/ports/auth/access-token-service.js';

import type {
    AccessTokenClaims,
} from '../../domain/auth/auth.types.js';

import {
    AuthError,
} from '../../domain/auth/auth.errors.js';

import {
    AUTH_POLICY,
} from '../../domain/auth/auth.policy.js';

interface JwtAccessTokenConfig {
    secret: string;
    issuer: string;
    audience: string;
}

export class JwtAccessTokenService
    implements AccessTokenService {
    private readonly key: Uint8Array;

    constructor(
        private readonly config: JwtAccessTokenConfig,
    ) {
        if (!/^[a-fA-F0-9]{64}$/.test(config.secret)) {
            throw new Error('Invalid JWT secret');
        }

        this.key = Buffer.from(config.secret, 'hex');
    }

    async sign(
        claims: AccessTokenClaims,
    ): Promise<string> {
        return new SignJWT({
            sid: claims.sessionId,
        })
            .setProtectedHeader({
                alg: 'HS256',
                typ: 'JWT',
            })
            .setSubject(claims.userId)
            .setIssuer(this.config.issuer)
            .setAudience(this.config.audience)
            .setIssuedAt()
            .setExpirationTime(
                `${AUTH_POLICY.ACCESS_TOKEN_TTL_SECONDS}s`,
            )
            .sign(this.key);
    }

    async verify(
        token: string,
    ): Promise<AccessTokenClaims> {
        try {
            const { payload } = await jwtVerify(
                token,
                this.key,
                {
                    algorithms: ['HS256'],
                    issuer: this.config.issuer,
                    audience: this.config.audience,
                    requiredClaims: [
                        'sub',
                        'sid',
                        'iat',
                        'exp',
                    ],
                },
            );

            if (
                typeof payload.sub !== 'string' ||
                payload.sub.length === 0 ||
                typeof payload.sid !== 'string' ||
                payload.sid.length === 0
            ) {
                throw new AuthError(
                    'INVALID_ACCESS_TOKEN',
                    'Invalid access token claims',
                );
            }

            return {
                userId: payload.sub,
                sessionId: payload.sid,
            };
        } catch (error) {
            if (error instanceof errors.JOSEError) {
                throw new AuthError(
                    'INVALID_ACCESS_TOKEN',
                    'Invalid or expired access token',
                );
            }

            throw error;
        }
    }
}