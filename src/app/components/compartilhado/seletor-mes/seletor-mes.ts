import { Component, computed, model } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { mesAtual, nomeDoMes, somarMeses } from '../../../utils/mes';

// Mes anterior / proximo com o nome por extenso no meio ("dezembro de 2026"). Uso: [(mes)]="mes".
@Component({
  selector: 'app-seletor-mes',
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <div class="seletor" role="group" aria-label="Mês de referência">
      <button mat-icon-button type="button" (click)="mudar(-1)" aria-label="Mês anterior" matTooltip="Mês anterior">
        <mat-icon>chevron_left</mat-icon>
      </button>
      <span class="nome" aria-live="polite">{{ nome() }}</span>
      <button mat-icon-button type="button" (click)="mudar(1)" aria-label="Próximo mês" matTooltip="Próximo mês">
        <mat-icon>chevron_right</mat-icon>
      </button>
      @if (!ehMesAtual()) {
        <button matButton type="button" class="hoje" (click)="mes.set(atual)">Mês atual</button>
      }
    </div>
  `,
  styles: `
    .seletor {
      display: inline-flex;
      align-items: center;
      gap: 0.15rem;
      padding: 0.2rem;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-full);
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
    }
    .nome {
      display: inline-block;
      min-width: 9.5rem;
      color: var(--color-text-primary);
      font-weight: 700;
      text-align: center;
    }
    .nome::first-letter {
      text-transform: uppercase;
    }
    .hoje {
      --mat-button-text-container-height: 32px;
      margin-right: 0.25rem;
      --mat-button-text-label-text-color: var(--color-accent-strong);
    }
  `,
})
export class SeletorMes {
  readonly mes = model.required<string>();
  readonly atual = mesAtual();

  readonly nome = computed(() => nomeDoMes(this.mes()));
  readonly ehMesAtual = computed(() => this.mes() === this.atual);

  mudar(quantidade: number): void {
    this.mes.set(somarMeses(this.mes(), quantidade));
  }
}
