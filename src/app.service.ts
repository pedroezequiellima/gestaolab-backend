import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealthStatus() {
    return {
      status: 'ok',
      message: 'API GestãoLab operacional, Jesus é Deus!',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }
}