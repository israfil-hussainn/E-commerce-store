import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseService } from './database/database.service';
import { ProductModule } from './product/product.module';
import { ConfigModule } from '@nestjs/config';
import { CartModule } from './cart/cart.module';
import { ReviewModule } from './review/review.module';
import { AddressModule } from './address/address.module';
import { ProfileModule } from './profile/profile.module';
import { UploadModule } from './upload/upload.module';
import { MailModule } from './mail/mail.module';
import { RedisModule } from './redis/redis.module';
import { PaymentModule } from './payment/payment.module';
import { PaymentOptionsModule } from './payment-options/payment-options.module';
import { AdminModule } from './admin/admin.module';
import { DeliveryModule } from './delivery/delivery.module';

@Module({
  imports: [
    ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env',
        }),
        // ## For Localhost
    // TypeOrmModule.forRoot({
    //   type: process.env.DB_TYPE! as any,
    //   host: process.env.DB_HOST!,
    //   port: parseInt(process.env.DB_PORT!, 10),
    //   username: process.env.DB_USERNAME!,
    //   password: process.env.DB_PASSWORD!,
    //   database: process.env.DB_DATABASE!,
    //   autoLoadEntities: true,
    //   synchronize: true,
    // }),
    TypeOrmModule.forRoot({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  autoLoadEntities: true,
  synchronize: true,
  ssl: true,
})
,
    AuthModule,
    ProductModule,
    CartModule,
    ReviewModule,
    AddressModule,
    ProfileModule,
    UploadModule,
    MailModule,
    RedisModule,
    PaymentModule,
    PaymentOptionsModule,
    AdminModule,
    DeliveryModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    DatabaseService
  ],
})

export class AppModule {}
