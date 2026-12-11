import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Recorrencia } from '../models/recorrencia.model';
import { RecorrenciaService } from '../services/recorrencia.service';

export const recorrenciaResolver: ResolveFn<Recorrencia> = (route) => {
  return inject(RecorrenciaService).findById(Number(route.paramMap.get('id')));
};
