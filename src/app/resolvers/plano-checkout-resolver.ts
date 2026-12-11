import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ItemCatalogoPlano } from '../models/plano.model';
import { PlanoService } from '../services/plano.service';

// Plano escolhido no checkout (/assinar/:idPlano). O usuario nao tem GET /planos/{id} (so o admin):
// o plano vem do catalogo. Plano inexistente ou inativo volta para o catalogo.
export const planoCheckoutResolver: ResolveFn<ItemCatalogoPlano> = (route) => {
  const router = inject(Router);
  const id = Number(route.paramMap.get('idPlano'));
  const voltar = new RedirectCommand(router.parseUrl('/planos/catalogo'));
  return inject(PlanoService)
    .catalogo(0, 100)
    .pipe(
      map((pagina) => pagina.items.find((item) => item.plano.id === id && item.plano.ativo) ?? voltar),
      catchError(() => of(voltar)),
    );
};
