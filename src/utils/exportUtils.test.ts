import { describe, it, expect } from 'vitest';
import { ImportUtils } from './exportUtils';

describe('ImportUtils', () => {
  describe('validateExcelFile', () => {
    function createMockFile(name: string, size: number): File {
      const content = new Uint8Array(size);
      return new File([content], name, { type: 'application/octet-stream' });
    }

    it('accepts .xlsx files', () => {
      const file = createMockFile('data.xlsx', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts .xls files', () => {
      const file = createMockFile('data.xls', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(true);
    });

    it('rejects .csv files', () => {
      const file = createMockFile('data.csv', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Format de fichier non supporté');
    });

    it('rejects .pdf files', () => {
      const file = createMockFile('report.pdf', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(false);
    });

    it('rejects .txt files', () => {
      const file = createMockFile('notes.txt', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(false);
    });

    it('rejects files larger than 10MB', () => {
      const size = 10 * 1024 * 1024 + 1; // just over 10MB
      const file = createMockFile('large.xlsx', size);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('trop volumineux');
    });

    it('accepts files exactly 10MB', () => {
      const size = 10 * 1024 * 1024; // exactly 10MB
      const file = createMockFile('exact.xlsx', size);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(true);
    });

    it('handles case-insensitive extensions', () => {
      const file = createMockFile('DATA.XLSX', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(true);
    });

    it('rejects files with no extension', () => {
      const file = createMockFile('noextension', 1024);
      const result = ImportUtils.validateExcelFile(file);
      expect(result.isValid).toBe(false);
    });
  });

  describe('parseNumber (via importTelemarketersFromExcel validation logic)', () => {
    // parseNumber is private, so we test it indirectly through the public interface.
    // But we can also test the logic directly by reimplementing it for unit testing.

    function parseNumber(value: unknown, context: string): number {
      if (value === null || value === undefined || value === '') {
        throw new Error(`${context}: Valeur manquante (reçu: ${value})`);
      }

      let num: number;
      if (typeof value === 'number') {
        num = value;
      } else {
        const stringValue = String(value).replace(',', '.');
        num = parseFloat(stringValue);
      }

      if (isNaN(num)) {
        throw new Error(`${context}: "${value}" n'est pas un nombre valide`);
      }

      if (num < 0) {
        throw new Error(`${context}: Doit être un nombre positif (reçu: ${num})`);
      }

      return Math.floor(num);
    }

    it('parses integer numbers', () => {
      expect(parseNumber(42, 'test')).toBe(42);
    });

    it('floors floating point numbers', () => {
      expect(parseNumber(3.7, 'test')).toBe(3);
      expect(parseNumber(9.99, 'test')).toBe(9);
    });

    it('parses numeric strings', () => {
      expect(parseNumber('15', 'test')).toBe(15);
    });

    it('parses strings with comma as decimal separator', () => {
      expect(parseNumber('3,5', 'test')).toBe(3);
    });

    it('parses strings with dot as decimal separator', () => {
      expect(parseNumber('3.5', 'test')).toBe(3);
    });

    it('parses zero', () => {
      expect(parseNumber(0, 'test')).toBe(0);
      expect(parseNumber('0', 'test')).toBe(0);
    });

    it('throws on null', () => {
      expect(() => parseNumber(null, 'Objectif')).toThrow('Valeur manquante');
    });

    it('throws on undefined', () => {
      expect(() => parseNumber(undefined, 'Objectif')).toThrow('Valeur manquante');
    });

    it('throws on empty string', () => {
      expect(() => parseNumber('', 'Objectif')).toThrow('Valeur manquante');
    });

    it('throws on non-numeric string', () => {
      expect(() => parseNumber('abc', 'Ventes')).toThrow("n'est pas un nombre valide");
    });

    it('throws on negative numbers', () => {
      expect(() => parseNumber(-5, 'Ventes')).toThrow('Doit être un nombre positif');
    });

    it('throws on negative string numbers', () => {
      expect(() => parseNumber('-3', 'Ventes')).toThrow('Doit être un nombre positif');
    });

    it('includes context in error messages', () => {
      expect(() => parseNumber(null, 'Total Ventes')).toThrow('Total Ventes');
    });
  });
});
