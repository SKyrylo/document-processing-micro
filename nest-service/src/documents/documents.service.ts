import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import {
  HeadObjectCommand,
  HeadObjectCommandOutput,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import { DbService } from '../prisma/db.service.js';
import { UploadDocumentDto } from './dtos/upload.dto.js';
import awsConfig from '../config/aws.config.js';

const PDF_CONTENT_TYPE = 'application/pdf';
const UPLOAD_URL_TTL_SECONDS = 15 * 60;

@Injectable()
export class DocumentsService {
  private readonly s3: S3Client;

  constructor(
    private readonly dbService: DbService,
    @Inject(awsConfig.KEY) private readonly aws: ConfigType<typeof awsConfig>,
  ) {
    this.s3 = new S3Client({
      region: this.aws.region,
      credentials: {
        accessKeyId: this.aws.accessKeyId,
        secretAccessKey: this.aws.secretAccessKey,
      },
    });
  }

  private toDocumentResponse(document: {
    id: number;
    name: string;
    contentType: string;
    sizeBytes: number;
    status: string;
  }) {
    return {
      id: document.id,
      name: document.name,
      contentType: document.contentType,
      sizeBytes: document.sizeBytes,
      status: document.status,
    };
  }

  async uploadDocument(userId: number, uploadDocumentDto: UploadDocumentDto) {
    const { name, sizeBytes } = uploadDocumentDto;

    if (!name.toLowerCase().endsWith('.pdf')) {
      throw new BadRequestException('Only PDF files are allowed');
    }

    const s3Key = `uploads/${userId}/${uuidv4()}.pdf`;
    const document = await this.dbService.orm.Document.create({
      userId,
      name,
      contentType: PDF_CONTENT_TYPE,
      sizeBytes,
      s3Key,
      status: 'pending_upload',
    });

    try {
      const uploadUrl = await getSignedUrl(
        this.s3,
        new PutObjectCommand({
          Bucket: this.aws.bucket,
          Key: s3Key,
          ContentType: PDF_CONTENT_TYPE,
          ContentLength: sizeBytes,
        }),
        { expiresIn: UPLOAD_URL_TTL_SECONDS },
      );

      return {
        id: document.id,
        name: document.name,
        contentType: document.contentType,
        sizeBytes: document.sizeBytes,
        status: document.status,
        uploadUrl,
        headers: {
          'Content-Type': PDF_CONTENT_TYPE,
          'Content-Length': String(sizeBytes),
        },
      };
    } catch {
      await this.dbService.orm.Document.where({
        id: document.id,
        userId,
      }).delete();
      throw new InternalServerErrorException('Could not create upload URL');
    }
  }

  async completeDocument(id: number, userId: number) {
    const document = await this.dbService.orm.Document.where({
      id,
      userId,
    }).first();

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.status === 'uploaded') {
      return this.toDocumentResponse(document);
    }

    if (document.status !== 'pending_upload') {
      throw new ConflictException('Document is not in pending upload state');
    }

    let res: HeadObjectCommandOutput;
    try {
      res = await this.s3.send(
        new HeadObjectCommand({
          Bucket: this.aws.bucket,
          Key: document.s3Key,
        }),
      );
    } catch (error: unknown) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        ?.$metadata?.httpStatusCode;
      const name = (error as { name?: string })?.name;

      if (status === 404 || name === 'NotFound' || name === 'NoSuchKey') {
        throw new BadRequestException('Upload is not in S3 yet');
      }

      throw new InternalServerErrorException('Could not verify upload');
    }

    if (
      res.ContentLength !== document.sizeBytes ||
      res.ContentType !== PDF_CONTENT_TYPE
    ) {
      await this.dbService.orm.Document.where({ id, userId }).update({
        status: 'failed',
        error:
          res.ContentLength !== document.sizeBytes
            ? 'File size mismatch'
            : 'Invalid file type',
      });

      throw new BadRequestException(
        res.ContentLength !== document.sizeBytes
          ? 'File size mismatch'
          : 'Invalid file type',
      );
    }

    try {
      await this.dbService.orm.Document.where({ id, userId }).update({
        status: 'uploaded',
      });

      return this.toDocumentResponse({
        ...document,
        status: 'uploaded',
      });
    } catch {
      throw new InternalServerErrorException(
        'Could not update document status',
      );
    }
  }

  async getDocuments(userId: number) {
    const documents = await this.dbService.orm.Document.where({ userId })
      .orderBy((document) => document.createdAt.desc())
      .all();

    return documents.map((document) => ({
      id: document.id,
      name: document.name,
      contentType: document.contentType,
      sizeBytes: document.sizeBytes,
      status: document.status,
      error: document.error,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    }));
  }
}
