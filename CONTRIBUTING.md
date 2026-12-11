# Cómo colaborar

Gracias por ayudar. Esta herramienta guía decisiones de ahorro de personas reales, así que cada regla y cada cifra se valida antes de publicarse.

## Antes de empezar
```bash
cd app && npm install && npm test
```
Las pruebas deben pasar antes y después de tu cambio.

## Actualizar cortes o reglas (lo más común)
1. Edita `app/src/datos/cortes.json` (cortes por tramo y región) o `app/src/datos/reglas.json` (mínimos de ahorro y límites de RSH).
2. Indica en el campo `fuente` de qué documento sale la cifra (PDF del Minvu, resolución o decreto).
3. Revisa cada cifra contra el documento oficial. Una segunda persona debe confirmarla en el pull request.
4. Corre `npm test` y abre el pull request con el enlace al documento.

## Reglas de privacidad
- **Nunca** subas nombres, RUT, cartolas ni nóminas completas. Las nóminas del Minvu traen datos personales: extrae solo región, tramo y puntaje de corte.
- Los casos de prueba van **anonimizados**: solo cifras del cálculo, sin datos que identifiquen a la persona.

## Reglas de la app
- No agregues recomendaciones que empujen a declarar datos falsos. Toda sugerencia sobre el núcleo o las condiciones dice "solo si es real".
- No sugieras bajar el RSH ni ocultar ingresos.
- La app debe seguir diciendo que es independiente, que no es del Minvu y que el puntaje es una estimación.

## Reportar errores
Abre un issue con: tramo, región, datos ingresados (sin datos personales), puntaje que dio la app y puntaje oficial si lo conoces.

## Licencias
Al contribuir aceptas que tu código se publique bajo AGPL-3.0 y tus datos bajo CC BY 4.0.
