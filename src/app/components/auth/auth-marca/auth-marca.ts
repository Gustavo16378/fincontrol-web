import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Logo } from '../../logo/logo';

// Painel de marca das telas de acesso (login, cadastro, nova senha). So apresentacao: o desenho e o
// simbolo do FinControl (grafico de rosa) ampliado, com doze fatias decorativas, sem nenhum dado.
// Os estilos ficam em styles.css (.auth-marca e .rosa).
interface Fatia {
  d: string;
  destaque: boolean;
  atraso: string;
}

const RAIOS = [0.62, 0.78, 1, 0.7, 0.86, 0.6, 0.8, 0.66, 0.9, 0.58, 0.74, 0.84];

function fatias(raio: number): Fatia[] {
  const passo = (2 * Math.PI) / RAIOS.length;
  const ponto = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
  return RAIOS.map((fator, i) => {
    const r = raio * fator;
    const a0 = -Math.PI / 2 + i * passo;
    const a1 = a0 + passo;
    return {
      d: `M0,0 L${ponto(r, a0)} A${r},${r} 0 0,1 ${ponto(r, a1)} Z`,
      destaque: fator === 1,
      atraso: `${i * 45}ms`,
    };
  });
}

@Component({
  selector: 'app-auth-marca',
  imports: [MatIconModule, Logo],
  host: { class: 'auth-marca', 'aria-hidden': 'true' },
  template: `
    <div class="auth-marca-topo">
      <app-logo class="auth-logo" />
      <span class="auth-nome"><strong>Fin</strong>Control</span>
    </div>

    <div class="auth-mensagem">
      <p class="auth-titulo">Cada real no lugar certo.</p>
      <p class="auth-frase">
        Receitas, despesas, metas e contas fixas, com um painel que mostra para onde vai o seu dinheiro.
      </p>
    </div>

    <ul class="auth-itens">
      <li><span class="auth-item-icone"><mat-icon>swap_vert</mat-icon></span> Transações separadas entre pessoal e empresa</li>
      <li><span class="auth-item-icone"><mat-icon>flag</mat-icon></span> Metas que avisam antes de estourar o limite</li>
      <li><span class="auth-item-icone"><mat-icon>autorenew</mat-icon></span> Contas fixas lançadas sozinhas todo mês</li>
    </ul>

    <svg class="rosa" viewBox="-110 -110 220 220" focusable="false">
      @for (anel of aneis; track anel) {
        <circle class="rosa-anel" [attr.r]="anel" />
      }
      @for (fatia of fatias; track $index) {
        <path class="rosa-fatia" [class.rosa-destaque]="fatia.destaque" [attr.d]="fatia.d"
          [style.animation-delay]="fatia.atraso" />
      }
      <circle class="rosa-miolo" r="9" />
    </svg>
  `,
})
export class AuthMarca {
  protected readonly aneis = [25, 50, 75, 100];
  protected readonly fatias = fatias(100);
}
