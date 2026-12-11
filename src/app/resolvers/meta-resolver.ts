import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Meta } from '../models/meta.model';
import { MetaService } from '../services/meta.service';

export const metaResolver: ResolveFn<Meta> = (route) => {
  return inject(MetaService).findById(Number(route.paramMap.get('id')));
};
