import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  app.enableCors();

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Matchmat Sports Platform API')
    .setDescription(
      `
      Martial Arts Sports Management Platform API with:
      - JWT Authentication with access & refresh tokens
      - 6 Role-based access control (SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR)
      - PostgreSQL database with Prisma ORM
      - AWS S3 integration for file operations
      - WebSocket implementation with Socket.IO
      - Stripe payment processing with subscriptions
      - Comprehensive validation and error handling
    `,
    )
    .setVersion('1.0.0')
    .addTag('Authentication', 'User authentication and authorization endpoints')
    .addTag('S3', 'AWS S3 file operations endpoints')
    .addTag('WebSocket', 'Real-time WebSocket communication endpoints')
    .addTag('Stripe', 'Payment processing and subscription management endpoints')
    .addBearerAuth(
      {
        description: 'JWT Authorization header using the Bearer scheme',
        name: 'Authorization',
        bearerFormat: 'JWT',
        scheme: 'Bearer',
        type: 'http',
        in: 'Header',
      },
      'access-token',
    )
    .addServer(`http://localhost:${process.env.PORT ?? 3000}`, 'Development server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      deepLinking: true,
    },
    customCss: `
      .swagger-ui {
        background: white;
      }
    `,
  });

  await app.listen(process.env.PORT ?? 3000);

  console.log(
    `🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`,
  );
  console.log(
    `📚 Swagger documentation is available at: http://localhost:${process.env.PORT ?? 3000}/api/docs`,
  );
  console.log(
    `🔌 API is available at: http://localhost:${process.env.PORT ?? 3000}/api/v1`,
  );
}
void bootstrap();
