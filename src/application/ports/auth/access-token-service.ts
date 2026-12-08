import type {
    AccessTokenClaims
} from '../../../domain/auth/auth.types.js';

export interface AccessTokenService {
    sign(claims: AccessTokenClaims): Promise<string>;

    verify(token: string): Promise<AccessTokenClaims>;
}

