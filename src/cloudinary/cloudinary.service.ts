import { Injectable } from '@nestjs/common';
import { UploadApiResponse, v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {

  // ## Upload Media to Server 
async uploadImage(files: Express.Multer.File[] | Express.Multer.File, folder:string):Promise<UploadApiResponse[]>{
  const filesArray = Array.isArray(files) ? files : [files]

  const allowedImageTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
  ];

  const allowedVideoTypes = [
    'video/mp4',
    'video/mkv',
  ];

  const uploadPromises = filesArray.map(file => 
    new Promise<UploadApiResponse>((resolve,reject) => {

      let resourceType: 'image' | 'video';

      if (allowedImageTypes.includes(file.mimetype)) {
        resourceType = 'image';
      } else if (allowedVideoTypes.includes(file.mimetype)) {
        resourceType = 'video';
      } else {
        return reject(new Error(`File type not allowed: ${file.mimetype}`));
      }

      cloudinary.uploader.upload_stream(
        {
          folder,
           resource_type: resourceType,
        },
        (error,result)=> {
          if(error) return reject(error);
          resolve(result as UploadApiResponse)
        }
      ).end(file.buffer)
    })
  )
  return Promise.all(uploadPromises)
}

// ## Delete Media From Server
async deleteImage(publicId: string) {
  return cloudinary.uploader.destroy(publicId);
}

}