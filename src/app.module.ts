import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

function parseDatabaseUrl(url?: string) {
  if (!url) return undefined;
  try {
    const u = new URL(url);
    return {
      type: 'postgres' as const,
      host: u.hostname,
      port: u.port ? Number(u.port) : 5432,
      username: u.username || undefined,
      password: u.password ? decodeURIComponent(u.password) : undefined,
      database: u.pathname ? u.pathname.replace(/^\//, '') : undefined,
      autoLoadEntities: true,
      synchronize: true,
    } as any;
  } catch (err) {
    return undefined;
  }
}

const dbConfig = parseDatabaseUrl(process.env.DATABASE_URL);

@Module({
  imports: [
    TypeOrmModule.forRoot({
      ...(dbConfig ?? { type: 'postgres', autoLoadEntities: true, synchronize: true }),
    }),
    UsersModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
