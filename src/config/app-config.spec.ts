import { Test, TestingModule } from '@nestjs/testing';
import { AppConfig } from './app-config';

describe('AppConfigService', () => {
  let service: AppConfig;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppConfig],
    }).compile();

    service = module.get<AppConfig>(AppConfig);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
