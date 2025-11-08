import { DataSource } from 'typeorm';
import dataSource from '../typeorm.config';

async function runMigrations() {
  try {
    const connection = await dataSource.initialize();
    console.log('Running migrations...');
    
    await connection.runMigrations();
    
    console.log('Migrations completed successfully');
    await connection.destroy();
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();