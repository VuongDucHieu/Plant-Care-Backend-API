import {
    createHmac,
    randomBytes
} from 'node:crypto';

import type {
    GeneratedRefreshToken,
    RefreshTokenService
} from '../../application/ports/auth/refresh-token-service.js';

export class CryptoRefreshTokenService implements RefreshTokenService {
    private readonly key: Buffer;

    constructor(pepper: string) {
        if (!/^[a-fA-F0-9]{64}$/i.test(pepper)) {
            throw new Error('Invalid refresh token pepper.')
        }

        this.key = Buffer.from(pepper, 'hex');
    }

    generate(): GeneratedRefreshToken {
        const rawToken = randomBytes(32).toString('base64url');

        return {
            rawToken,
            tokenHash: this.hash(rawToken)
        };
    }

    hash(rawToken: string): string {
        return createHmac('sha256', this.key).update(rawToken).digest('hex');
    }
}