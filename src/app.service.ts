import { Injectable } from '@nestjs/common';


export interface Cat {
  name: string;
  age: number;
  gender: string;
}
@Injectable()
export class AppService {
  private readonly cats:Cat[] = [];

  create(cats:Cat) {
    this.cats.push(cats);
  }

  findAll() {
    return this.cats;
  }
  }

