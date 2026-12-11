import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

let proximoId = 0;

// Barra de filtros das listas. No computador mostra tudo numa linha (como o antigo div.filters);
// no celular deixa a vista so o campo marcado com a classe "filtro-fixo" (a busca) e recolhe os
// outros atras do botao "Filtros". So apresentacao: os campos continuam ligados na tela que usa.
@Component({
  selector: 'app-filtros',
  imports: [MatButtonModule, MatIconModule],
  host: { class: 'filters', '[class.filtros-abertos]': 'aberto()' },
  template: `
    <ng-content select=".filtro-fixo" />
    <button matButton="outlined" type="button" class="filtros-alternar" (click)="aberto.set(!aberto())"
      [attr.aria-expanded]="aberto()" [attr.aria-controls]="id">
      <mat-icon>{{ aberto() ? 'expand_less' : 'tune' }}</mat-icon>
      {{ aberto() ? 'Ocultar filtros' : 'Filtros' }}
    </button>
    <div class="filtros-mais" [id]="id">
      <ng-content />
    </div>
  `,
})
export class Filtros {
  protected readonly aberto = signal(false);
  protected readonly id = `filtros-${proximoId++}`;
}
