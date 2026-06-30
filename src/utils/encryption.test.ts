import { describe, it, expect, vi } from 'vitest';
import { PasswordUtils } from './encryption';

describe('PasswordUtils', () => {
  describe('hashPassword', () => {
    it('returns a bcrypt hash string', async () => {
      const hash = await PasswordUtils.hashPassword('mySecret123');
      expect(hash).toMatch(/^\$2[aby]\$\d+\$/);
    });

    it('produces different hashes for the same input (unique salt)', async () => {
      const hash1 = await PasswordUtils.hashPassword('samePassword');
      const hash2 = await PasswordUtils.hashPassword('samePassword');
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('verifyPassword', () => {
    it('returns true for a matching password', async () => {
      const hash = await PasswordUtils.hashPassword('correctPassword');
      const result = await PasswordUtils.verifyPassword('correctPassword', hash);
      expect(result).toBe(true);
    });

    it('returns false for a wrong password', async () => {
      const hash = await PasswordUtils.hashPassword('correctPassword');
      const result = await PasswordUtils.verifyPassword('wrongPassword', hash);
      expect(result).toBe(false);
    });

    it('returns false when bcrypt.compare throws', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const result = await PasswordUtils.verifyPassword('any', 'invalid-hash-format');
      expect(result).toBe(false);
      consoleSpy.mockRestore();
    });
  });

  describe('generateTemporaryPassword', () => {
    it('generates a password of default length 12', () => {
      const password = PasswordUtils.generateTemporaryPassword();
      expect(password).toHaveLength(12);
    });

    it('generates a password of the specified length', () => {
      const password = PasswordUtils.generateTemporaryPassword(20);
      expect(password).toHaveLength(20);
    });

    it('generates a password of length 1', () => {
      const password = PasswordUtils.generateTemporaryPassword(1);
      expect(password).toHaveLength(1);
    });

    it('only contains characters from the allowed charset', () => {
      const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
      const password = PasswordUtils.generateTemporaryPassword(100);
      for (const char of password) {
        expect(charset).toContain(char);
      }
    });

    it('generates different passwords on successive calls', () => {
      const passwords = new Set(
        Array.from({ length: 10 }, () => PasswordUtils.generateTemporaryPassword())
      );
      expect(passwords.size).toBeGreaterThan(1);
    });
  });

  describe('validatePasswordStrength', () => {
    it('flags a password shorter than 8 characters but can still be valid if other criteria met', () => {
      const result = PasswordUtils.validatePasswordStrength('Ab1!');
      // score: 0 (length) + 1 (lowercase) + 1 (uppercase) + 1 (digit) + 1 (special) = 4
      expect(result.score).toBe(4);
      expect(result.isValid).toBe(true);
      expect(result.feedback).toContain('Le mot de passe doit contenir au moins 8 caractères');
    });

    it('gives full score (5) for a strong password', () => {
      const result = PasswordUtils.validatePasswordStrength('StrongP@ss1');
      expect(result.score).toBe(5);
      expect(result.isValid).toBe(true);
      expect(result.feedback).toHaveLength(0);
    });

    it('flags missing lowercase letter', () => {
      const result = PasswordUtils.validatePasswordStrength('ABCDEFGH1!');
      expect(result.feedback).toContain('Ajoutez au moins une lettre minuscule');
    });

    it('flags missing uppercase letter', () => {
      const result = PasswordUtils.validatePasswordStrength('abcdefgh1!');
      expect(result.feedback).toContain('Ajoutez au moins une lettre majuscule');
    });

    it('flags missing digit', () => {
      const result = PasswordUtils.validatePasswordStrength('Abcdefgh!');
      expect(result.feedback).toContain('Ajoutez au moins un chiffre');
    });

    it('flags missing special character', () => {
      const result = PasswordUtils.validatePasswordStrength('Abcdefgh1');
      expect(result.feedback).toContain('Ajoutez au moins un caractère spécial');
    });

    it('is valid when score >= 3', () => {
      // 8+ chars (1) + lowercase (1) + uppercase (1) = 3, missing digit & special
      const result = PasswordUtils.validatePasswordStrength('Abcdefgh');
      expect(result.score).toBe(3);
      expect(result.isValid).toBe(true);
    });

    it('is invalid when score < 3', () => {
      // only lowercase (1) + length >= 8 (1) = 2
      const result = PasswordUtils.validatePasswordStrength('abcdefgh');
      expect(result.score).toBe(2);
      expect(result.isValid).toBe(false);
    });

    it('handles empty string', () => {
      const result = PasswordUtils.validatePasswordStrength('');
      expect(result.score).toBe(0);
      expect(result.isValid).toBe(false);
      expect(result.feedback.length).toBeGreaterThan(0);
    });
  });
});
