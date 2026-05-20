
import { Injectable } from '@nestjs/common';
import * as Minio from 'minio';

@Injectable()
export class MinioService {
  private client: Minio.Client;
  private bucket: string;
  private publicURL?: string;

  constructor() {
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000', 10),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin'
    });
    this.bucket = process.env.MINIO_BUCKET || 'employee-files';
    this.publicURL = process.env.MINIO_PUBLIC_URL; // optional host rewrite
  }

  async ensureBucket() {
    const exists = await this.client.bucketExists(this.bucket).catch(()=>false);
    if (!exists) {
      await this.client.makeBucket(this.bucket, '');
    }
  }

  private rewrite(url: string) {
    if (this.publicURL) {
      try {
        const u = new URL(url);
        const pub = new URL(this.publicURL);
        u.host = pub.host;
        u.protocol = pub.protocol;
        return u.toString();
      } catch { return url; }
    }
    return url;
  }

  async presignPut(objectKey: string, contentType?: string, expirySeconds = 3600) {
    await this.ensureBucket();
    const headers: any = {};
    if (contentType) headers['response-content-type'] = contentType;
    const url = await this.client.presignedPutObject(this.bucket, objectKey, expirySeconds);
    return this.rewrite(url);
  }

  async presignGet(objectKey: string, expirySeconds = 3600) {
    await this.ensureBucket();
    const url = await this.client.presignedGetObject(this.bucket, objectKey, expirySeconds);
    return this.rewrite(url);
  }
}
