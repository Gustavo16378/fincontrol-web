import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, model } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { map, startWith } from 'rxjs';
import { codigoPixSimulado, linhaDigitavelSimulada, modulosQrIlustrativo } from '../../../models/pagamento-simulado';

// ids do enum FormaPagamento do back
export const FORMA_PIX = 1;
export const FORMA_CARTAO = 2;
export const FORMA_BOLETO = 3;

// Pagamento SIMULADO do checkout (ambiente academico, RN15). Nada daqui vai para o back alem do
// id da forma escolhida: o QR, o codigo Pix, a linha do boleto e os campos do cartao sao so interface.
@Component({
  selector: 'app-pagamento-simulado',
  imports: [CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './pagamento-simulado.html',
  styleUrl: './pagamento-simulado.css',
})
export class PagamentoSimulado {
  private readonly snack = inject(MatSnackBar);

  readonly forma = model.required<number>();
  readonly valor = input.required<number>();
  readonly referencia = input.required<string>();

  readonly FORMA_PIX = FORMA_PIX;
  readonly FORMA_CARTAO = FORMA_CARTAO;
  readonly FORMA_BOLETO = FORMA_BOLETO;
  readonly formas = [
    { id: FORMA_PIX, nome: 'Pix', icone: 'qr_code_2', detalhe: 'Aprovação na hora' },
    { id: FORMA_CARTAO, nome: 'Cartão', icone: 'credit_card', detalhe: 'Crédito, renova sozinho' },
    { id: FORMA_BOLETO, nome: 'Boleto', icone: 'barcode', detalhe: 'Vence em 3 dias' },
  ];

  readonly codigoPix = computed(() => codigoPixSimulado(this.referencia(), this.valor()));
  readonly qr = computed(() => modulosQrIlustrativo(this.codigoPix()));
  readonly linhaBoleto = computed(() => linhaDigitavelSimulada(this.referencia(), this.valor()));

  readonly cartao = inject(FormBuilder).nonNullable.group({
    numero: ['', [Validators.required, Validators.pattern(/^\d{4} ?\d{4} ?\d{4} ?\d{4}$/)]],
    nome: ['', [Validators.required, Validators.minLength(3)]],
    validade: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  private readonly cartaoValores = toSignal(this.cartao.valueChanges.pipe(startWith(this.cartao.getRawValue()), map(() => this.cartao.getRawValue())), {
    initialValue: this.cartao.getRawValue(),
  });

  // previa do cartao (so os 4 ultimos digitos aparecem)
  readonly finalCartao = computed(() => this.cartaoValores().numero.replace(/\D/g, '').slice(-4).padStart(4, '•'));
  readonly nomeCartao = computed(() => this.cartaoValores().nome.toUpperCase() || 'NOME NO CARTÃO');
  readonly validadeCartao = computed(() => this.cartaoValores().validade || 'MM/AA');

  // o checkout confere antes de confirmar
  valido(): boolean {
    if (this.forma() !== FORMA_CARTAO) return true;
    this.cartao.markAllAsTouched();
    return this.cartao.valid;
  }

  // numero de teste conhecido (Visa de testes); nada e validado num gateway
  usarCartaoDeTeste(): void {
    this.cartao.setValue({ numero: '4111 1111 1111 1111', nome: 'Cliente Teste', validade: '12/30', cvv: '123' });
  }

  copiar(texto: string, rotulo: string): void {
    navigator.clipboard
      ?.writeText(texto)
      .then(() => this.snack.open(`${rotulo} copiado.`, 'Ok', { duration: 2500, horizontalPosition: 'end', verticalPosition: 'top' }))
      .catch(() => undefined);
  }
}
