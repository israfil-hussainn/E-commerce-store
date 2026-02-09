import { BadRequestException, Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { addReviewDto } from './dto/addReview.dto';
import { updateReviewDto } from './dto/updateReview.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { Payment } from 'src/payment/payment.entity';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    private readonly CloudinaryService: CloudinaryService,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  // ## Adding review of Ordered products with video and images
  async addReview(
    userId: string,
    productId: string,
    AddReviewDto: addReviewDto,
    image1?: Express.Multer.File,
    image2?: Express.Multer.File,
    image3?: Express.Multer.File,
  ): Promise<{ message: string; review: Review }> {
        try {
    const payment = await this.paymentRepository.findOne({
      where: {
        userId: userId,
        productId: productId,
      },
    });
    if (!payment) {
      throw new BadRequestException(
        "You cannot add a review for this product as you haven't purchased it",
      );
    }

    const reviewCount = await this.reviewRepository.count({
      where: { userId: userId, productId: productId },
    });

    if (reviewCount >= 3) {
      throw new BadRequestException(
        'You cannot add more than 3 reviews for this product',
      );
    }
    const review = await this.reviewRepository.create({
      ...AddReviewDto,
      userId: userId,
      productId: productId,
    });

    if (!review) {
      throw new BadRequestException('Failed to add Review');
    }

      if (image1) {
        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image1,
          folderName,
        );
        review.image1Url = result[0].secure_url;
        review.image1PublicId = result[0].public_id;
      }

      if (image2) {
        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image2,
          folderName,
        );
        review.image2Url = result[0].secure_url;
        review.image2PublicId = result[0].public_id;
      }

      if (image3) {
        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image3,
          folderName,
        );
        review.videoUrl = result[0].secure_url;
        review.videoPublicId = result[0].public_id;
      }

      const newReview = await this.reviewRepository.save(review);

      return {
        message: 'Review Added Successfully',
        review: newReview,
      };
    } catch (error) {
      console.log(error);
      throw new BadRequestException(error.message || 'Failed to add Review');
    }
  }

  // ## updating review of products with video and images
  async updateReview(
    userId: string,
    productId: string,
    reviewId: string,
    updateReviewDto: updateReviewDto,
    image1?: Express.Multer.File,
    image2?: Express.Multer.File,
    image3?: Express.Multer.File,
  ): Promise<{ message: string; review: Review }> {
       try {
    const review = await this.reviewRepository.findOne({
      where: {
        userId: userId,
        productId: productId,
        reviewId: reviewId,
      },
    });

    if (!review) {
      throw new BadRequestException('Review not found');
    }

 
      if (image1) {
        if (review.image1PublicId) {
          await this.CloudinaryService.deleteImage(review.image1PublicId);
        }

        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image1,
          folderName,
        );
        review.image1Url = result[0].secure_url;
        review.image1PublicId = result[0].public_id;
      }

      if (image2) {
        if (review.image2PublicId) {
          await this.CloudinaryService.deleteImage(review.image2PublicId);
        }

        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image2,
          folderName,
        );
        review.image2Url = result[0].secure_url;
        review.image2PublicId = result[0].public_id;
      }

      if (image3) {
        if (review.videoPublicId) {
          await this.CloudinaryService.deleteImage(review.videoPublicId);
        }

        const folderName = `${this.reviewRepository.metadata.tableName}/${productId}`;
        const result = await this.CloudinaryService.uploadImage(
          image3,
          folderName,
        );
        review.videoUrl = result[0].secure_url;
        review.videoPublicId = result[0].public_id;
      }

      Object.assign(review, updateReviewDto);

      await this.reviewRepository.save(review);

      return {
        message: 'Review Updated Successfully',
        review: review,
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed to update Review');
    }
  }

  // ## deleting review of products with video and images
  async deleteReview(
    userId: string,
    productId: string,
    reviewId: string,
  ): Promise<{ message: string }> {
    try {
      const product = await this.reviewRepository.findOne({
        where: { userId: userId, productId: productId, reviewId: reviewId },
      });

      if (product?.image1PublicId) {
        await this.CloudinaryService.deleteImage(product.image1PublicId);
      }

      if (product?.image2PublicId) {
        await this.CloudinaryService.deleteImage(product.image2PublicId);
      }

      if (product?.videoPublicId) {
        await this.CloudinaryService.deleteImage(product.videoPublicId);
      }
      const deleteReview = await this.reviewRepository.delete({
        userId: userId,
        productId: productId,
        reviewId: reviewId,
      });

      if (deleteReview.affected === 0) {
        throw new BadRequestException('Review not found');
      }
      return {
        message: 'Review Deleted Successfully',
      };
    } catch (error) {
      throw new BadRequestException('Failed to delete Review');
    }
  }

  // ## Geting current review of products with video and images
  async getReviews(
    userId: string,
    productId: string,
  ): Promise<{ message: string; reviews: Review[] }> {
    try {
      const reviews = await this.reviewRepository.find({
        where: {
          userId: userId,
          productId: productId,
        },
      });

      if (!reviews) {
        throw new BadRequestException('Reviews not found');
      }
      return {
        message: 'Review Fetched Successfully..',
        reviews: reviews,
      };
    } catch (error) {
      throw new BadRequestException('Failed to Fetch your Reviews');
    }
  }

  // ## Geting all review of products with video and images
  async getAllReviews(
    productId: string,
  ): Promise<{ message: string; reviews: Review[] }> {
    try {
      const allReviews = await this.reviewRepository.find({
        where: { productId: productId },
      });

      if (!allReviews) {
        throw new BadRequestException('Reviews not found');
      }
      return {
        message: 'All Review Fetched Successfully..',
        reviews: allReviews,
      };
    } catch (error) {
      throw new BadRequestException('Failed to Fetch your Reviews');
    }
  }
}
