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
    // Si no hay valor, por defecto mostramos $ 0 en lugar de dejarlo en blanco
    if (value === null || value === undefined || value === '') {
      return '$ 0';
    }

    // Convertimos a número por si el backend lo manda como string
    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    // Si por alguna razón el texto no era un número, devolvemos $ 0
    if (isNaN(numValue)) {
      return '$ 0';
    }

    // Formateamos estrictamente para sacar el número con puntos (Ej: 30.000)
    // Sin decirle que es moneda para que no meta el texto "COP" por error
    const formatted = new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numValue);

    // Retornamos nuestro símbolo $ forzado junto con el número formateado
    return `$ ${formatted}`;
  }
}