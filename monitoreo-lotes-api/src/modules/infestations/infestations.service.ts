import { db } from '@/database/index.js';
import { plagas } from '@/database/schemas.js';
import { Injectable } from '@nestjs/common';

@Injectable()
export class InfestationsService {
  public getInfestationList() {
    return db.select().from(plagas);
  }
}
