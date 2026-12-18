import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InfestationsController } from './infestations.controller.js';
import { InfestationsService } from './infestations.service.js';

describe('InfestationsController', () => {
  let controller: InfestationsController;
  let service: { getInfestationList: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    service = { getInfestationList: vi.fn() };

    const moduleRef = await Test.createTestingModule({
      controllers: [InfestationsController],
      providers: [{ provide: InfestationsService, useValue: service }],
    }).compile();

    controller = moduleRef.get(InfestationsController);
  });

  it('TEST -> GET /infestations/list', async () => {
    const list = [{ id: 1, nombre: 'Chinche' }];
    service.getInfestationList.mockResolvedValue(list);

    await expect(controller.getInfestationList()).resolves.toBe(list);
    expect(service.getInfestationList).toHaveBeenCalledTimes(1);
  });
});
