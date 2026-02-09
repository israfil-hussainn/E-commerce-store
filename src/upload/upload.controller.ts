import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Controller('upload')
export class UploadController {
  constructor(private cloudinaryService: CloudinaryService) {}
// ## Uploading Files controller
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File, @Request() req) {
    const userId = req.user.id;
    const result = await this.cloudinaryService.uploadImage(file, userId);
    return {
      message: 'Uploaded successfully',
      urls: result.map((item) => item.secure_url),
    };
  }
}
