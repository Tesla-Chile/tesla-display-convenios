# Simulador de créditos · Tesla Chile

Aplicación web local e independiente, sin autenticación, base de datos ni dependencias externas. Requiere Node.js 20 o posterior.

## Ejecutar

```sh
npm start
```

Abrir http://127.0.0.1:5180. Detener con Ctrl+C. No abrir index.html con file:// porque utiliza módulos JavaScript.

```sh
npm test
```

## Estructura

- `index.html`, `src/style.css`, `src/app.js`: interfaz responsive y validación inmediata.
- `src/finance.js`: funciones independientes de amortización francesa, cuotón e impuesto; política tributaria parametrizable.
- `src/offers.js`: bancos, tasas, bonos, fechas y restricciones. Añadir nuevas entidades aquí y extender su selector en la interfaz.
- `tests/finance.test.js`: pruebas con amortización independiente, tasa cero, cuotón en dos vencimientos, gastos financiados, impuesto y validaciones.
- `convenios-anterior.html`: página original conservada.

## Supuestos y definiciones

Cuotas a fin de mes, desde el mes 1, tasa mensual fija. Para capital P, tasa i, n cuotas regulares y cuotón B en mes M, la cuota es `(P - B/(1+i)^M) / ((1-(1+i)^(-n))/i)`. Si i=0, `(P-B)/n`. M puede ser n o n+1; el cuotón es adicional a la cuota regular cuando coincide con ella. No se permite una cuota negativa. El plazo se limita a 120 cuotas.

Porcentajes del pie y cuotón sobre el precio ingresado. Cuando el precio ya incluye el bono, el precio original previo al beneficio no se conoce: no se reconstruye ni se vuelve a descontar el bono. Las promociones no alteran el precio ni confirman elegibilidad. Se permite usar una promoción vencida solo como referencia histórica explícita.

Impuesto general: capital documentado × min(0,00066 × meses o fracción, 0,008). Si se financia, `P = (precio neto - pie + gastos financiados)/(1-tasa tributaria)` para incluir el propio impuesto en el capital, sin circularidad ni doble conteo. El impuesto pagado inicialmente no genera intereses. Fuente: https://www.sii.cl/preguntas_frecuentes/otros_impuestos/001_390_0354.htm . Otros tratamientos requieren una política tributaria apropiada; este simulador aplica el régimen general solicitado.

Seguro automotriz: pago mensual separado durante todo el plazo contractual, incluyendo el mes adicional del cuotón. No genera intereses. Desgravamen: no se asigna ni estima ningún valor.

Costo del financiamiento = intereses + impuesto + todos los gastos ingresados + seguro automotriz. Total desembolsado = precio neto + costo del financiamiento. Incluye el pie y todos los pagos, sin duplicar gastos financiados. Los cálculos conservan precisión y solo redondean la presentación a CLP; una cotización bancaria puede ajustar cuotas y última amortización por redondeo.

Datos comerciales proporcionados por el solicitante, no verificados comercialmente. La vigencia se compara con la fecha del dispositivo en America/Santiago. Para pago antes del 15/12/2026 se registra el 14/12/2026 como último día. No se afirma el cumplimiento de condiciones por precio. No es una cotización oficial ni entrega CAE.

## Publicación futura

Listo para un repositorio GitHub: no requiere secretos ni instalación de paquetes. Puede servirse como sitio estático (por ejemplo GitHub Pages) con index.html, src/ y assets/. No se ha publicado ni configurado un remoto automáticamente. La comparación simultánea, ahorro frente a combustión y PDF quedan fuera de esta entrega; la función pura simulate permite añadir esas vistas sin acoplarlas al formulario.

