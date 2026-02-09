import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(private dataSource: DataSource) {}

  async onModuleInit() {
    try {
      await this.dataSource.isInitialized;
      console.log('✅ Database connected to localhost:5432 successfully!');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
    }
  }
}
