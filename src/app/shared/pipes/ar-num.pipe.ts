import { Pipe, PipeTransform } from '@angular/core';
import { arNum } from '../../core/utils/number.utils';

/** {{ 12 | arNum }} -> ١٢ */
@Pipe({ name: 'arNum' })
export class ArNumPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return arNum(value ?? 0);
  }
}
