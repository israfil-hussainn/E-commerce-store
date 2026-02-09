import { PartialType } from '@nestjs/mapped-types';
import { addReviewDto } from './addReview.dto';

export class updateReviewDto extends PartialType(addReviewDto) {}
