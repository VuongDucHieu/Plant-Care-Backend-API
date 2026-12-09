import { randomBytes } from 'node:crypto';

import {
    describe,
    expect,
    it,
} from 'vitest';

import {
    CryptoRefreshTokenService,
} from '../../../../src/infra/auth/crypto-refresh-token-service.js';

describe('CryptoRefreshTokenService', () => {
    const pepper = randomBytes(32).toString('hex');

    const service = new CryptoRefreshTokenService(
        pepper,
    );

    it('should generate a random token and its hash', () => {
        const result = service.generate();

        expect(result.rawToken).toHaveLength(43);

        expect(result.tokenHash).toMatch(
            /^[a-f0-9]{64}$/,
        );

        expect(result.rawToken).not.toBe(
            result.tokenHash,
        );
    });

    it('should generate different refresh tokens', () => {
        const first = service.generate();

        const second = service.generate();

        expect(first.rawToken).not.toBe(
            second.rawToken,
        );

        expect(first.tokenHash).not.toBe(
            second.tokenHash,
        );
    });

    it('should reproduce the same hash for the same token', () => {
        const result = service.generate();

        expect(
            service.hash(result.rawToken),
        ).toBe(result.tokenHash);
    });

    it('should produce a different hash for a different token', () => {
        const first = service.generate();

        const second = service.generate();

        expect(
            service.hash(second.rawToken),
        ).not.toBe(first.tokenHash);
    });

    it('should produce a different hash with another pepper', () => {
        const anotherService =
            new CryptoRefreshTokenService(
                randomBytes(32).toString('hex'),
            );

        const result = service.generate();

        expect(
            anotherService.hash(result.rawToken),
        ).not.toBe(result.tokenHash);
    });
});