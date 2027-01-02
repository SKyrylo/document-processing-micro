/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { DocumentsService } from './documents.service.js';
import { DbService } from '../prisma/db.service.js';

const AWS_CONFIG_KEY = 'aws';

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(),
}));

jest.mock('uuid', () => ({
  v4: () => 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
}));

jest.mock('../prisma/db.service.js', () => ({
  DbService: class DbService {},
}));

jest.mock('../config/aws.config.js', () => ({
  __esModule: true,
  default: { KEY: 'aws' },
}));

const getSignedUrlMock = getSignedUrl as jest.MockedFunction<
  typeof getSignedUrl
>;

describe('DocumentsService', () => {
  const documentCreate = jest.fn();
  const documentWhere = jest.fn();
  const documentDelete = jest.fn();
  const documentOrderBy = jest.fn();
  const documentAll = jest.fn();

  let service: DocumentsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    documentWhere.mockReturnValue({
      delete: documentDelete,
      orderBy: documentOrderBy,
    });
    documentOrderBy.mockReturnValue({ all: documentAll });

    const moduleRef = await Test.createTestingModule({
      providers: [
        DocumentsService,
        {
          provide: DbService,
          useValue: {
            orm: {
              Document: {
                create: documentCreate,
                where: documentWhere,
              },
            },
          },
        },
        {
          provide: AWS_CONFIG_KEY,
          useValue: {
            region: 'eu-north-1',
            bucket: 'test-bucket',
            accessKeyId: 'test-access-key',
            secretAccessKey: 'test-secret-key',
          },
        },
      ],
    }).compile();

    service = moduleRef.get(DocumentsService);
  });

  it('creates a pending document for the user and returns a 15-minute upload URL', async () => {
    documentCreate.mockResolvedValue({
      id: 7,
      name: 'notes.pdf',
      contentType: 'application/pdf',
      sizeBytes: 2048,
      status: 'pending_upload',
      s3Key: 'uploads/3/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.pdf',
    });
    getSignedUrlMock.mockResolvedValue('https://s3.example/upload');

    const result = await service.uploadDocument(3, {
      name: 'notes.pdf',
      sizeBytes: 2048,
    });

    expect(documentCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 3,
        name: 'notes.pdf',
        contentType: 'application/pdf',
        sizeBytes: 2048,
        status: 'pending_upload',
        s3Key: 'uploads/3/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.pdf',
      }),
    );
    expect(getSignedUrlMock).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      { expiresIn: 900 },
    );
    expect(result).toEqual({
      id: 7,
      name: 'notes.pdf',
      contentType: 'application/pdf',
      sizeBytes: 2048,
      status: 'pending_upload',
      uploadUrl: 'https://s3.example/upload',
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': '2048',
      },
    });
  });

  it('rejects a file name that is not a PDF', async () => {
    await expect(
      service.uploadDocument(3, { name: 'notes.txt', sizeBytes: 2048 }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(documentCreate).not.toHaveBeenCalled();
  });

  it('lists only the current user documents, newest first', async () => {
    documentAll.mockResolvedValue([
      {
        id: 2,
        name: 'b.pdf',
        contentType: 'application/pdf',
        sizeBytes: 10,
        status: 'uploaded',
        error: null,
        createdAt: '2027-01-02T10:00:00.000Z',
        updatedAt: '2027-01-02T10:00:00.000Z',
      },
    ]);

    const result = await service.getDocuments(3);

    expect(documentWhere).toHaveBeenCalledWith({ userId: 3 });
    expect(result).toEqual([
      {
        id: 2,
        name: 'b.pdf',
        contentType: 'application/pdf',
        sizeBytes: 10,
        status: 'uploaded',
        error: null,
        createdAt: '2027-01-02T10:00:00.000Z',
        updatedAt: '2027-01-02T10:00:00.000Z',
      },
    ]);
  });
});
