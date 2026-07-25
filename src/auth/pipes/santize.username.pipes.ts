
import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

@Injectable()
export class SanitizeUsernamePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if(!value || typeof value !== 'string')
        throw new BadRequestException(
    'Username Must Be a Valid non-empty String'
);

    return value.trim().toLowerCase();
  }
}
