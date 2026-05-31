import { Injectable, BadRequestException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadService {
  private s3Client: S3Client | null = null;
  private useLocal = true;
  private bucketName = '';
  private publicUrl = '';

  constructor() {
    const endpoint = process.env.R2_ENDPOINT;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    this.bucketName = process.env.R2_BUCKET_NAME || '';
    this.publicUrl = process.env.R2_PUBLIC_URL || '';

    // Verifica se temos configurações do R2, caso contrário, usa local
    if (
      process.env.USE_LOCAL_STORAGE !== 'true' &&
      endpoint &&
      accessKeyId &&
      secretAccessKey &&
      this.bucketName
    ) {
      this.s3Client = new S3Client({
        region: 'auto',
        endpoint: endpoint,
        credentials: {
          accessKeyId: accessKeyId,
          secretAccessKey: secretAccessKey,
        },
      });
      this.useLocal = false;
      console.log('UploadService: Inicializado com Cloudflare R2.');
    } else {
      console.log('UploadService: Configurado para usar armazenamento LOCAL de arquivos.');
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo fornecido.');
    }

    const fileExtension = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${fileExtension}`;

    if (this.useLocal) {
      return this.uploadToLocal(file, uniqueName);
    } else {
      return this.uploadToR2(file, uniqueName);
    }
  }

  // Upload Local Fallback
  private async uploadToLocal(file: Express.Multer.File, filename: string): Promise<string> {
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');
    
    // Garante que o diretório de uploads existe
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    await fs.promises.writeFile(filePath, file.buffer);
    
    // Retorna a rota relativa acessível através do Nginx/backend estático
    return `/uploads/${filename}`;
  }

  // Upload Cloudflare R2
  private async uploadToR2(file: Express.Multer.File, filename: string): Promise<string> {
    if (!this.s3Client) {
      throw new BadRequestException('S3 Client não está configurado.');
    }

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: filename,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );

      // Retorna a URL pública CDN ou a URL do bucket
      return this.publicUrl
        ? `${this.publicUrl.replace(/\/$/, '')}/${filename}`
        : `https://${this.bucketName}.r2.cloudflarestorage.com/${filename}`;
    } catch (error) {
      console.error('Erro no upload para Cloudflare R2:', error);
      // Fallback para local caso falhe a conexão na nuvem
      console.warn('Executando fallback automático de upload para armazenamento local.');
      return this.uploadToLocal(file, filename);
    }
  }
}
