import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  Put,
  Param,
  Delete,
  Get,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';
import { addReviewDto } from './dto/addReview.dto';
import { updateReviewDto } from './dto/updateReview.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // ## Adding review
  // Post-Route:- /review/productId
  @UseGuards(AuthGuard)
  @Post(':productId')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image1', maxCount: 1 },
        { name: 'image2', maxCount: 1 },
        { name: 'image3', maxCount: 1 },
      ],
      {
        limits: { fileSize: 30 * 1024 * 1024 },
      },
    ),
  )
  async addReview(
    @UploadedFiles() files: any,
    @Param('productId') productId: string,
    @Body() dto: addReviewDto,
    @Request() req,
  ) {
    const file1 = files.image1?.[0];
    const file2 = files.image2?.[0];
    const file3 = files.image3?.[0];

    return this.reviewService.addReview(
      req.user.id,
      productId,
      dto,
      file1,
      file2,
      file3,
    );
  }

  // ## Updating review
  // Put-Route:- /review/productId/reviewId
  @UseGuards(AuthGuard)
  @Put(':productId/:reviewId')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image1', maxCount: 1 },
        { name: 'image2', maxCount: 1 },
        { name: 'image3', maxCount: 1 },
      ],
      {
        limits: { fileSize: 30 * 1024 * 1024 },
      },
    ),
  )
  async updateReview(
    @UploadedFiles() files: any,
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Body() dto: updateReviewDto,
    @Request() req,
  ) {
    const image1 = files.image1?.[0];
    const image2 = files.image2?.[0];
    const image3 = files.image3?.[0];

    return this.reviewService.updateReview(
      req.user.id,
      productId,
      reviewId,
      dto,
      image1,
      image2,
      image3,
    );
  }

  // ## Deleting review
  // Delete-Route:- /review/productId/reviewId
  @UseGuards(AuthGuard)
  @Delete(':productId/:reviewId')
  async deleteReview(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Request() req,
  ) {
    const userId = req.user.id;

    return await this.reviewService.deleteReview(userId, productId, reviewId);
  }

  // ## Get current user review of this product
  // Get-Route:- /review/productId
  @UseGuards(AuthGuard)
  @Get(':productId')
  async GetReview(@Param('productId') productId: string, @Request() req) {
    const userId = req.user.id;

    return await this.reviewService.getReviews(userId, productId);
  }

  // ## Get all user review of this product
  // Post-Route:- /review/productId/reviews
  @UseGuards(AuthGuard)
  @Get(':productId/reviews')
  async GetAllReview(@Param('productId') productId: string) {
    return await this.reviewService.getAllReviews(productId);
  }
}
