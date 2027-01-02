import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DocumentsService } from './documents.service.js';
import { AuthGuard } from '../guards/auth.guard.js';
import { UploadDocumentDto } from './dtos/upload.dto.js';

@UseGuards(AuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  async uploadDocument(
    @Req() req: { userId: number },
    @Body() uploadDocumentDto: UploadDocumentDto,
  ) {
    return this.documentsService.uploadDocument(req.userId, uploadDocumentDto);
  }

  @Post(':id/complete')
  @HttpCode(200)
  async completeDocument(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { userId: number },
  ) {
    return this.documentsService.completeDocument(id, req.userId);
  }

  @Get()
  async getDocuments(@Req() req: { userId: number }) {
    return this.documentsService.getDocuments(req.userId);
  }
}
