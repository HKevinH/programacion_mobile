import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe para formatear precios en peso colombiano (COP)
 * Formato: $ 45.000 (símbolo, espacio, número con punto como separador de miles)
 * Ejemplo: 45000 -> "$ 45.000"
 */
@Pipe({
  name: 'colombianCurrency',
  standalone: true,
})
export class ColombianCurrencyPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) {
      return '';
    }

    if (numValue <= 0) {
      return '';
    }

    // Formatear con separador de miles en punto (.) y sin decimales
    const formatted = numValue.toLocaleString('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    return `$ ${formatted}`;
  }
}
