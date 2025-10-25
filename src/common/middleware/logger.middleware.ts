import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    const startTime = Date.now();

    this.logger.log(
      `[${method}] ${originalUrl} - IP: ${ip} - User-Agent: ${userAgent}`,
    );

    res.on('finish', () => {
      const { statusCode } = res;
      const contentLength = res.get('content-length');
      const responseTime = Date.now() - startTime;

      let statusColor = '';
      if (statusCode >= 500) statusColor = '🔴';
      else if (statusCode >= 400) statusColor = '🟠';
      else if (statusCode >= 300) statusColor = '🟡';
      else if (statusCode >= 200) statusColor = '🟢';

      this.logger.log(
        `${statusColor} [${method}] ${originalUrl} - Status: ${statusCode} - ${responseTime}ms - Size: ${contentLength || 0}B`,
      );
    });

    next();
  }
}
