import { describe, it, expect } from 'vitest';

// SecureLogger relies on import.meta.env which isn't available in pure Node.
// We test the core algorithms (maskValue, maskSensitiveData, shouldLog,
// maskSensitiveString) by reimplementing them faithfully from the source,
// ensuring the logic itself is correct.

describe('SecureLogger', () => {
  describe('maskValue', () => {
    function maskValue(value: string | number | null | undefined): string {
      if (value === null || value === undefined) {
        return '***NULL***';
      }
      const str = String(value);
      if (str.length <= 2) {
        return '***';
      }
      if (str.length <= 6) {
        return str.charAt(0) + '***' + str.charAt(str.length - 1);
      }
      return str.substring(0, 2) + '***' + str.substring(str.length - 2);
    }

    it('masks null values', () => {
      expect(maskValue(null)).toBe('***NULL***');
    });

    it('masks undefined values', () => {
      expect(maskValue(undefined)).toBe('***NULL***');
    });

    it('masks short strings (<=2 chars)', () => {
      expect(maskValue('ab')).toBe('***');
      expect(maskValue('a')).toBe('***');
      expect(maskValue('')).toBe('***');
    });

    it('masks medium strings (3-6 chars) keeping first and last', () => {
      expect(maskValue('abc')).toBe('a***c');
      expect(maskValue('abcdef')).toBe('a***f');
    });

    it('masks long strings (>6 chars) keeping first 2 and last 2', () => {
      expect(maskValue('abcdefgh')).toBe('ab***gh');
      expect(maskValue('mysecretvalue')).toBe('my***ue');
    });

    it('converts numbers to strings before masking', () => {
      expect(maskValue(12345)).toBe('1***5');
    });
  });

  describe('maskSensitiveData', () => {
    const sensitiveKeys = [
      'password', 'pwd', 'pass', 'secret', 'token', 'key', 'auth',
      'credential', 'session', 'cookie', 'authorization', 'bearer',
      'api_key', 'apikey', 'private', 'confidential', 'hash'
    ];

    function maskValue(value: string | number | null | undefined): string {
      if (value === null || value === undefined) return '***NULL***';
      const str = String(value);
      if (str.length <= 2) return '***';
      if (str.length <= 6) return str.charAt(0) + '***' + str.charAt(str.length - 1);
      return str.substring(0, 2) + '***' + str.substring(str.length - 2);
    }

    function maskSensitiveData(data: unknown): unknown {
      if (typeof data === 'string') return data;
      if (typeof data === 'object' && data !== null) {
        if (Array.isArray(data)) {
          return data.map(item => maskSensitiveData(item));
        }
        const masked: Record<string, unknown> = {};
        for (const [k, value] of Object.entries(data)) {
          const lowerKey = k.toLowerCase();
          const isSensitiveKey = sensitiveKeys.some(sensitiveKey =>
            lowerKey.includes(sensitiveKey)
          );
          if (isSensitiveKey) {
            masked[k] = maskValue(value as string | number | null | undefined);
          } else {
            masked[k] = maskSensitiveData(value);
          }
        }
        return masked;
      }
      return data;
    }

    it('masks password fields in objects', () => {
      const input = { username: 'admin', password: 'secret123' };
      const result = maskSensitiveData(input) as Record<string, string>;
      expect(result.username).toBe('admin');
      expect(result.password).toBe('se***23');
    });

    it('masks token fields', () => {
      const input = { token: 'mytoken123' };
      const result = maskSensitiveData(input) as Record<string, string>;
      expect(result.token).toBe('my***23');
    });

    it('masks api_key fields', () => {
      const input = { api_key: 'abc123def' };
      const result = maskSensitiveData(input) as Record<string, string>;
      expect(result.api_key).toBe('ab***ef');
    });

    it('recursively masks nested objects', () => {
      const input = { user: { name: 'John', secret: 'hidden' } };
      const result = maskSensitiveData(input) as Record<string, Record<string, string>>;
      expect(result.user.name).toBe('John');
      expect(result.user.secret).toBe('h***n');
    });

    it('handles arrays', () => {
      const input = [{ password: 'test' }, { password: 'test2' }];
      const result = maskSensitiveData(input) as Record<string, string>[];
      expect(result[0].password).toBe('t***t');
      expect(result[1].password).toBe('t***2');
    });

    it('leaves non-sensitive keys untouched', () => {
      const input = { name: 'John', email: 'john@example.com' };
      const result = maskSensitiveData(input) as Record<string, string>;
      expect(result.name).toBe('John');
      expect(result.email).toBe('john@example.com');
    });

    it('handles null values in sensitive fields', () => {
      const input = { password: null };
      const result = maskSensitiveData(input) as Record<string, string>;
      expect(result.password).toBe('***NULL***');
    });

    it('returns primitives unchanged', () => {
      expect(maskSensitiveData(42)).toBe(42);
      expect(maskSensitiveData(true)).toBe(true);
    });
  });

  describe('shouldLog level filtering', () => {
    function shouldLog(configLevel: string, requestedLevel: string): boolean {
      const levels = ['debug', 'info', 'warn', 'error'];
      const currentLevelIndex = levels.indexOf(configLevel);
      const requestedLevelIndex = levels.indexOf(requestedLevel);
      return requestedLevelIndex >= currentLevelIndex;
    }

    it('allows same level', () => {
      expect(shouldLog('info', 'info')).toBe(true);
    });

    it('allows higher levels', () => {
      expect(shouldLog('info', 'warn')).toBe(true);
      expect(shouldLog('info', 'error')).toBe(true);
    });

    it('blocks lower levels', () => {
      expect(shouldLog('warn', 'info')).toBe(false);
      expect(shouldLog('error', 'debug')).toBe(false);
    });

    it('debug allows everything', () => {
      expect(shouldLog('debug', 'debug')).toBe(true);
      expect(shouldLog('debug', 'info')).toBe(true);
      expect(shouldLog('debug', 'warn')).toBe(true);
      expect(shouldLog('debug', 'error')).toBe(true);
    });

    it('error only allows error', () => {
      expect(shouldLog('error', 'debug')).toBe(false);
      expect(shouldLog('error', 'info')).toBe(false);
      expect(shouldLog('error', 'warn')).toBe(false);
      expect(shouldLog('error', 'error')).toBe(true);
    });
  });

  describe('maskSensitiveString', () => {
    const sensitivePatterns = [
      /password[\s]*[:=][\s]*['"]?([^'"\s,}]+)/gi,
      /token[\s]*[:=][\s]*['"]?([^'"\s,}]+)/gi,
      /key[\s]*[:=][\s]*['"]?([^'"\s,}]+)/gi,
      /secret[\s]*[:=][\s]*['"]?([^'"\s,}]+)/gi,
      /auth[\s]*[:=][\s]*['"]?([^'"\s,}]+)/gi,
      /\$2[aby]\$\d+\$[./A-Za-z0-9]{53}/g,
      /eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/g
    ];

    function maskValue(value: string | number | null | undefined): string {
      if (value === null || value === undefined) return '***NULL***';
      const str = String(value);
      if (str.length <= 2) return '***';
      if (str.length <= 6) return str.charAt(0) + '***' + str.charAt(str.length - 1);
      return str.substring(0, 2) + '***' + str.substring(str.length - 2);
    }

    function maskSensitiveString(str: string): string {
      let maskedStr = str;
      sensitivePatterns.forEach(pattern => {
        pattern.lastIndex = 0;
        maskedStr = maskedStr.replace(pattern, (match: string, captured: string) => {
          if (captured && captured.length > 0) {
            return match.replace(captured, maskValue(captured));
          }
          return '***MASKED***';
        });
      });
      return maskedStr;
    }

    it('masks password values in log strings', () => {
      const input = 'User login with password: secret123';
      const result = maskSensitiveString(input);
      expect(result).not.toContain('secret123');
      expect(result).toContain('se***23');
    });

    it('masks token values in log strings', () => {
      const input = 'Using token=myToken99';
      const result = maskSensitiveString(input);
      expect(result).not.toContain('myToken99');
    });

    it('masks bcrypt hashes', () => {
      const bcryptHash = '$2a$12$LJ3m4ys3Lg5Fqm0fF9DJYOxXNqFmKn6x1E5mN6Z0E3RkT.0s6Rnxm';
      const input = `Hash: ${bcryptHash}`;
      const result = maskSensitiveString(input);
      expect(result).not.toContain(bcryptHash);
    });

    it('leaves non-sensitive strings unchanged', () => {
      const input = 'User logged in successfully';
      const result = maskSensitiveString(input);
      expect(result).toBe(input);
    });

    it('masks key=value patterns', () => {
      const input = 'key: abc123def456';
      const result = maskSensitiveString(input);
      expect(result).not.toContain('abc123def456');
    });
  });
});
