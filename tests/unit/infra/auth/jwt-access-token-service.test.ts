import { randomBytes } from 'node:crypto';

import {
    describe,
    expect,
    it,
} from 'vitest';

import { SignJWT } from 'jose';

import {
    JwtAccessTokenService,
} from '../../../../src/infra/auth/jwt-access-token-service.js';

describe('JwtAccessTokenService', () => {
    const config = {
        secret: randomBytes(32).toString('hex'),
        issuer: 'plant-care-api',
        audience: 'plant-care-client',
    };

    const service = new JwtAccessTokenService(config);

    const claims = {
        userId: 'user-123',
        sessionId: 'session-456',
    };

    it('should sign and verify a valid access token', async () => {
        const token = await service.sign(claims);

        expect(
            await service.verify(token),
        ).toEqual(claims);
    });

    it('should reject a malformed token', async () => {
        await expect(
            service.verify('invalid-token'),
        ).rejects.toMatchObject({
            code: 'INVALID_ACCESS_TOKEN',
        });
    });

    it('should reject a token signed with another secret', async () => {
        const anotherService = new JwtAccessTokenService({
            ...config,
            secret: randomBytes(32).toString('hex'),
        });

        const token = await anotherService.sign(claims);

        await expect(
            service.verify(token),
        ).rejects.toMatchObject({
            code: 'INVALID_ACCESS_TOKEN',
        });
    });

    it('should reject a token with an incorrect audience', async () => {
        const anotherService = new JwtAccessTokenService({
            ...config,
            audience: 'another-client',
        });

        const token = await anotherService.sign(claims);

        await expect(
            service.verify(token),
        ).rejects.toMatchObject({
            code: 'INVALID_ACCESS_TOKEN',
        });
    });

    it('should reject an expired token', async () => {
        const token = await new SignJWT({
            sid: claims.sessionId,
        })
            .setProtectedHeader({ alg: 'HS256' })
            .setSubject(claims.userId)
            .setIssuer(config.issuer)
            .setAudience(config.audience)
            .setIssuedAt()
            .setExpirationTime(
                Math.floor(Date.now() / 1000) - 60,
            )
            .sign(Buffer.from(config.secret, 'hex'));

        await expect(
            service.verify(token),
        ).rejects.toMatchObject({
            code: 'INVALID_ACCESS_TOKEN',
        });
    });

    it('should reject a token without a session ID', async () => {
        const token = await new SignJWT({})
            .setProtectedHeader({ alg: 'HS256' })
            .setSubject(claims.userId)
            .setIssuer(config.issuer)
            .setAudience(config.audience)
            .setIssuedAt()
            .setExpirationTime('15m')
            .sign(Buffer.from(config.secret, 'hex'));

        await expect(
            service.verify(token),
        ).rejects.toMatchObject({
            code: 'INVALID_ACCESS_TOKEN',
        });
    });
});