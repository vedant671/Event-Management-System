import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Feedback } from '../../database/entities/feedback.entity';
import { CreateFeedbackDto } from './dto/create-feedback.dto';

@Injectable()
export class FeedbackService {
    constructor(
        @InjectRepository(Feedback)
        private readonly feedbackRepository: Repository<Feedback>,
    ) { }

    async create(eventId: string, userId: string, dto: CreateFeedbackDto): Promise<Feedback> {
        const existing = await this.feedbackRepository.findOne({
            where: { eventId, userId },
        });
        if (existing) {
            throw new BadRequestException('You have already submitted feedback for this event');
        }

        const feedback = this.feedbackRepository.create({
            id: uuidv4(),
            eventId,
            userId,
            ...dto,
        });
        return this.feedbackRepository.save(feedback);
    }

    async findByEvent(eventId: string): Promise<{ feedbacks: Feedback[]; stats: any }> {
        const feedbacks = await this.feedbackRepository.find({
            where: { eventId, isPublished: true },
            relations: ['user'],
            order: { createdAt: 'DESC' },
        });

        const stats = await this.feedbackRepository
            .createQueryBuilder('feedback')
            .select('AVG(feedback.rating)', 'averageRating')
            .addSelect('COUNT(*)', 'totalCount')
            .addSelect('SUM(CASE WHEN feedback.rating = 5 THEN 1 ELSE 0 END)', 'fiveStars')
            .addSelect('SUM(CASE WHEN feedback.rating = 4 THEN 1 ELSE 0 END)', 'fourStars')
            .addSelect('SUM(CASE WHEN feedback.rating = 3 THEN 1 ELSE 0 END)', 'threeStars')
            .addSelect('SUM(CASE WHEN feedback.rating = 2 THEN 1 ELSE 0 END)', 'twoStars')
            .addSelect('SUM(CASE WHEN feedback.rating = 1 THEN 1 ELSE 0 END)', 'oneStar')
            .where('feedback.eventId = :eventId', { eventId })
            .getRawOne();

        return { feedbacks, stats };
    }

    async respond(id: string, response: string): Promise<Feedback> {
        const feedback = await this.feedbackRepository.findOne({ where: { id } });
        if (!feedback) {
            throw new NotFoundException('Feedback not found');
        }
        feedback.organizerResponse = response;
        feedback.organizerRespondedAt = new Date();
        return this.feedbackRepository.save(feedback);
    }

    async markHelpful(id: string): Promise<void> {
        await this.feedbackRepository.increment({ id }, 'helpfulCount', 1);
    }
}
