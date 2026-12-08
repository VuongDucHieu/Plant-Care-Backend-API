import * as argon2 from 'argon2';

import type { PasswordHasher } from '../../application/ports/auth/password-hasher.js';

export class Argon2PasswordHasher implements PasswordHasher {
    async hash(password: string): Promise<string> {
        return argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 19456,
            timeCost: 2,
            parallelism: 1
        });
    }

    async verify(password: string, passwordHash: string): Promise<boolean> {
        return argon2.verify(passwordHash, password);
    }
}
