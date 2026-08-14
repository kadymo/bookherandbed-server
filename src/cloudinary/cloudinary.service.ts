import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import {
  v2 as cloudinary,
  UploadApiResponse,
  UploadApiErrorResponse,
} from 'cloudinary';
import * as streamifier from 'streamifier';
import { CLOUDINARY } from './cloudinary.provider';

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject(CLOUDINARY)
    private readonly cloudinaryConfig: Record<string, unknown>,
  ) {}
  uploadImage(
    file: Express.Multer.File,
    folder: string = 'bookher-and-bed',
  ): Promise<UploadApiResponse | UploadApiErrorResponse> {
    if (!file || !file.buffer) {
      throw new BadRequestException('No file buffer provided');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            const errReason: Error =
              error instanceof Error
                ? error
                : new Error(
                    typeof error === 'string' ? error : JSON.stringify(error),
                  );
            return reject(errReason);
          }
          if (!result) {
            const errReason: Error = new Error('Image upload failed');
            return reject(errReason);
          }
          resolve(result);
        },
      );

      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  }

  async uploadMultipleImages(
    files: Express.Multer.File[],
    folder: string = 'bookher-and-bed',
  ): Promise<string[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided for upload');
    }

    const uploadPromises = files.map((file) => this.uploadImage(file, folder));
    const results = await Promise.all(uploadPromises);
    return results.map((result) => (result as UploadApiResponse).secure_url);
  }
}
