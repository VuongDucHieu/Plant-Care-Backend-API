import { describe, expect, it } from 'vitest';

import { Argon2PasswordHasher } from
    '../../../../src/infra/auth/argon2-password-hasher.js';

describe('Argon2PasswordHasher', () => {
    const hasher = new Argon2PasswordHasher();

    const password = 'TestPassword@123';

    it('should hash a password using Argon2id', async () => {
        const hash = await hasher.hash(password);

        expect(hash).not.toBe(password);
        expect(hash.startsWith('$argon2id$')).toBe(true);
    });

    it('should verify a correct password', async () => {
        const hash = await hasher.hash(password);

        const result = await hasher.verify(
            password,
            hash,
        );

        expect(result).toBe(true);
    });

    it('should reject an incorrect password', async () => {
        const hash = await hasher.hash(password);

        const result = await hasher.verify(
            'WrongPassword',
            hash,
        );

        expect(result).toBe(false);
    });

    it('should generate different hashes for the same password', async () => {
        const firstHash = await hasher.hash(password);
        const secondHash = await hasher.hash(password);

        expect(firstHash).not.toBe(secondHash);

        expect(
            await hasher.verify(password, firstHash),
        ).toBe(true);

        expect(
            await hasher.verify(password, secondHash),
        ).toBe(true);
    });
});