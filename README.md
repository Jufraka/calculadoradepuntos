# Calculadora de puntaje DS1

Estima el puntaje de postulación al subsidio habitacional DS1 (sectores medios, Chile): puntaje por factor, comparación con el corte de la región, plan de ahorro con metas mensuales y recomendaciones para llegar al corte.

> **Aviso:** herramienta independiente. No es del Minvu, no usa sus logos ni garantiza que salgas seleccionado. El puntaje es una estimación; el oficial lo calcula el Minvu con los datos acreditados. Los cortes son de llamados anteriores y cambian.

## Qué hace
- Puntaje por seis factores (grupo familiar, hacinamiento, ahorro, permanencia, antigüedad, arriendo) para los tramos 1 a 4.
- Compara con el puntaje de corte de tu región (primer llamado nacional 2026).
- Plan de ahorro con saldo meta a fin de cada mes y depósito diario necesario.
- UF del día automática (SII) y proyección de la UF con la variación de los últimos 12 meses.
- Recomendaciones ordenadas por puntos. Nunca sugieren declarar datos que no sean ciertos.
- No pide RUT ni cartolas. Tus respuestas se guardan solo en tu navegador.

## Cómo correrla
Requiere [Node.js](https://nodejs.org) 22 o superior.

```bash
cd app
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm test         # pruebas de la lógica de puntaje y de la UF
npm run build    # genera app/dist (PWA)
```

## Estructura
| Ruta | Contenido |
| --- | --- |
| `app/src/calculo.js` | Lógica pura del puntaje (sin pantalla), con pruebas |
| `app/src/uf.js` | UF del día, variación de 12 meses y proyección |
| `app/src/app.js` | Interfaz y eventos |
| `app/src/datos/` | Datos que cambian en cada llamado: `cortes.json`, `reglas.json` |
| `app/public/uf.csv` | Serie de la UF, actualizada cada día por GitHub Actions |
| `app/scripts/` | Actualización de la UF desde el SII |
| `.github/workflows/` | Pruebas, UF diaria y publicación en GitHub Pages |

## Fuentes
- Decreto Supremo N° 1 (V. y U.) de 2011, versión del 22-10-2026, artículos 64 a 68.
- Resolución Exenta N° 1.650 de 2026 (segundo llamado nacional DS1).
- Nóminas de seleccionados del Minvu, primer llamado 2026 (puntajes de corte).
- UF: tabla oficial del [SII](https://www.sii.cl/valores_y_fechas/uf/).

## Licencias
- Código: [AGPL-3.0](LICENSE).
- Datos (`app/src/datos/` y `app/public/uf.csv`): [CC BY 4.0](LICENSE-DATOS.md).

Para colaborar, mira [CONTRIBUTING.md](CONTRIBUTING.md).
