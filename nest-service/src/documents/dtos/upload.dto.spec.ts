/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UploadDocumentDto } from './upload.dto.js';

describe('UploadDocumentDto', () => {
  async function errorsFor(input: Record<string, unknown>) {
    const dto = plainToInstance(UploadDocumentDto, input);
    return validate(dto);
  }

  it('accepts a PDF name and a size within 100 MB', async () => {
    const errors = await errorsFor({ name: '  notes.pdf  ', sizeBytes: 2048 });
    expect(errors).toHaveLength(0);
  });

  it('rejects an empty name', async () => {
    const errors = await errorsFor({ name: '   ', sizeBytes: 2048 });
    expect(errors.some((error) => error.property === 'name')).toBe(true);
  });

  it('rejects a size above 100 MB', async () => {
    const errors = await errorsFor({
      name: 'notes.pdf',
      sizeBytes: 100 * 1024 * 1024 + 1,
    });
    expect(errors.some((error) => error.property === 'sizeBytes')).toBe(true);
  });

  it('rejects a non-integer size', async () => {
    const errors = await errorsFor({ name: 'notes.pdf', sizeBytes: 1.5 });
    expect(errors.some((error) => error.property === 'sizeBytes')).toBe(true);
  });
});
