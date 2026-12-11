# Plan para escalar la calculadora de puntaje DS1

Dec 11, 2026 · @RD

## Resumen

La calculadora de puntaje DS1 pasa de prototipo a app pública en cuatro etapas, en unas 12 semanas. Será una app para celulares y de código abierto: el código, las reglas de puntaje y los cortes quedan públicos para que cualquiera los use y mejore. Sus funciones clave son la UF del día automática y un asistente que recomienda acciones concretas para pasar el puntaje de corte.

El objetivo es que cualquier persona que postule al subsidio para sectores medios sepa en 5 minutos cuántos puntos tiene, si puede postular, cuánto le falta para el corte de su región y qué hacer mes a mes para llegar.

Tres decisiones ordenan el plan: partir como app web instalable y después publicar en Google Play y App Store; dejar todo en un repositorio abierto, sin competir con otras apps; y guardar los datos públicos como archivos en ese repositorio, sumando una base de datos solo cuando lleguen las cuentas.

## La base actual

La versión de hoy ya calcula el puntaje completo de compra de vivienda en los cuatro tramos, pero depende de datos escritos a mano.

| Parte | Qué hace hoy | Límite |
| --- | --- | --- |
| Tramo y RSH | Revisa si la persona puede postular según su porcentaje y edad | Solo compra; no cubre construcción en sitio propio |
| Grupo familiar | Todos los factores del artículo 65 y 68 | No valida documentos |
| Hacinamiento, ahorro, permanencia, antigüedad, arriendo | Tablas del decreto | Permanencia depende de que la persona sepa sus saldos promedio |
| Valor UF | Campo manual | Hay que escribirlo cada vez |
| Puntajes de corte | Tramo 2 en 16 regiones y tramo 3 solo en Valparaíso, primer llamado 2026 | Faltan tramos y regiones; no se actualizan |
| Plan de ahorro | Proyección con depósito diario, depósito necesario y saldos meta por mes | Supone UF constante y no da consejos |
| Datos de la persona | Se guardan solo en su navegador | No hay cuentas ni recordatorios |

El punto de partida es la planilla Calculo\_puntos y el caso real de un postulante de Limache, tramo 2, que sirvió para validar las fórmulas.

## Sistema de puntos que aplica la app

El puntaje es la suma de seis factores, iguales en todos los tramos salvo el ahorro, que vale la mitad en los tramos 3 y 4. Fuente: Decreto Supremo N° 1 (V. y U.) de 2011, versión del 22-10-2026, artículos 65 y 68.

| Factor | Regla | Máximo |
| --- | --- | --- |
| Grupo familiar | 40 por integrante sin contar al postulante; 35 madre o padre solo con hijos hasta 24 años; 30 por menor hasta 5 años; 20 por menor de 6 a 18; 30 por persona con discapacidad inscrita; 150 si el postulante tiene 60 o más; 30 por otro integrante de 60 o más; 300 víctimas Valech o DD.DD.; 20 por servicio militar; 50 vivienda destruida; 40 por bombero; 40 Gendarmería (no se suma con servicio militar) | Sin tope |
| Hacinamiento | Personas por dormitorio: hasta 2 = 0; hasta 2,5 = 45; hasta 3 = 90; hasta 3,5 = 135; más de 3,5 = 270 | 270 |
| Monto de ahorro | Por UF sobre el mínimo, tramos 1 y 2: 4 puntos las primeras 60, 2 hasta 110, 1 hasta 160, 0,05 después. Tramos 3 y 4: 2; 1; 0,5; 0,05 | Crece muy lento sobre 160 UF |
| Permanencia | 25 por cada semestre cuyo saldo promedio llega al 75%, 50%, 25% y 12,5% del saldo al postular | 100 |
| Antigüedad | 25 por cada llamado DS1 o DS49 en que el postulante hábil no salió | Sin tope |
| Programa de arriendo | 80 por cada 12 meses de copago en el DS52 | 240 |

| Tramo | Vivienda hasta | RSH máximo | Mínimo del decreto | Mínimo llamado 2-2026 |
| --- | --- | --- | --- | --- |
| 1 | 1.100 UF | 60% (90% si 60+ años) | 50 UF | 30 UF |
| 2 | 1.600 UF | 80% (90% si 60+ años) | 70 UF | 40 UF |
| 3 | 2.200 UF | Solo tener RSH | 120 UF | 80 UF |
| 4 | 4.000 UF | Solo tener RSH | 200 UF | 200 UF |

Cada llamado fija sus propios mínimos, fechas y requisitos por resolución; la del segundo llamado 2026 es la Resolución Exenta N° 1.650. Por eso la app debe tratar los mínimos y los cortes como datos que se actualizan, no como constantes del código. Los cortes se publican por región, tramo y modalidad; en el primer llamado 2026 el tramo 2 fue de 191,55 en Tarapacá a 527,99 en Biobío.

## Qué tendrá la app

La app sigue el mismo recorrido que se hizo a mano con el caso de prueba, en siete pantallas. Para el lanzamiento bastan las pantallas 1 a 4 y la 7.

| Pantalla | Qué hace | Etapa |
| --- | --- | --- |
| 1. Inicio rápido | Pocas preguntas (RSH, región, núcleo, ahorro) y un primer puntaje con los tramos a los que puede postular | Lanzamiento |
| 2. Mi puntaje | Puntaje frente al corte, detalle por factor y comparación de los cuatro tramos | Lanzamiento |
| 3. Mis recomendaciones | Puntos que faltan y las tres acciones que más suman, con su efecto | Lanzamiento |
| 4. Mi plan de ahorro | Saldo meta a fin de cada mes, saldo real anotado y simulador de depósitos | Lanzamiento |
| 5. Avisos y calendario | Recordatorio de fin de mes, aviso de llamados nuevos y lista de requisitos antes de postular | Tiendas |
| 6. Datos al día | UF diaria, cortes del último llamado, mínimos y fechas de la resolución vigente | Lanzamiento, con mejoras después |
| 7. Ayuda | Explicación de cada factor, glosario y aviso de que es una estimación independiente | Lanzamiento |

La app no pide RUT ni cartolas, y no postula por la persona: la postulación se hace en el sitio del Minvu.

## Nueva función: UF del día

Una tarea automática del repositorio (GitHub Actions) consulta la UF una vez al día, la guarda y la deja lista para la app; la persona ya no la escribe. Se hace fuera del teléfono porque varias fuentes no se pueden consultar directo desde el navegador, y porque así la app sigue funcionando si una falla.

Cómo funciona:

1. Una tarea programada corre cada día a las 06:00 hora de Chile y pide el valor del día y de los próximos días publicados.
2. Guarda la serie en el archivo uf.csv del repositorio, con fecha, valor y fuente.
3. La app lee uf.csv al abrirse y muestra el valor del día con su fecha y fuente bajo el campo.
4. Si la consulta falla, usa el último valor guardado y avisa "UF del 10-12-2026". La persona puede seguir escribiéndola a mano.

Fuentes posibles, en orden de preferencia:

| Fuente | Tipo | Nota |
| --- | --- | --- |
| Banco Central de Chile, Base de Datos Estadísticos | Oficial | Requiere registro de usuario para su API; confirmar condiciones de uso |
| CMF (ex SBIF) | Oficial | API con clave gratuita; confirmar que siga vigente |
| [mindicador.cl](https://mindicador.cl/api) | No oficial, JSON abierto | Útil como respaldo; no depender solo de ella |
| [Tabla UF del SII](https://www.sii.cl/valores_y_fechas/uf/uf2026.htm) | Oficial, página web | Solo para verificar a mano |

La misma serie sirve para el plan de ahorro: en vez de suponer la UF de hoy hasta la fecha del llamado, la app proyecta la UF con la variación de los últimos 12 meses (+4,5% en 2026) y muestra el puntaje con ese supuesto.

## Nueva función: recomendaciones para alcanzar el corte

El asistente calcula cuántos puntos le faltan a la persona y le propone las acciones que más puntos dan por menos esfuerzo, ordenadas y con su efecto estimado. Es el mismo razonamiento que se hizo a mano con el caso de prueba, convertido en reglas.

Paso a paso:

1. **Revisar si puede postular.** Si el RSH supera el límite del tramo, propone el tramo al que sí puede ir. Si le falta ahorro, dice cuánto y en qué fecha lo junta con su depósito actual.
2. **Calcular la brecha.** Corte de su región y tramo menos su puntaje proyectado a la fecha del llamado.
3. **Probar cada palanca por separado** y medir cuántos puntos suma y cuánto cuesta.
4. **Ordenarlas** por puntos por peso o por esfuerzo, y mostrar las 3 primeras con un número concreto.
5. **Armar el plan mensual:** saldo meta a fin de cada mes, fechas del llamado y avisos.

| Palanca | Puntos que suma | Ejemplo de recomendación |
| --- | --- | --- |
| Postular a cada llamado aunque no alcance el corte | 25 por llamado en que no sale | "Postula en el primer llamado de 2027: sumas 25 puntos para el segundo." |
| Ahorrar más | 4, 2, 1 o 0,05 por UF según el rango (mitad en tramos 3 y 4) | "Sube tu depósito a $15.000 diarios para llegar a $5,3 millones al 31 de octubre: +56 puntos." |
| Mantener el saldo estable | Hasta 100 por permanencia | "Evita depositar todo al final: tus saldos promedio deben ser al menos el 75% y 50% del saldo final." |
| Declarar el núcleo real | 40 por integrante, más 30 o 20 por menores | "Si vives con tu pareja e hijo y están en tu RSH, decláralos: +100 puntos." Solo si es real. |
| Acreditar condiciones | 20 a 300 según la condición | "Si hiciste el servicio militar desde 2004, acredítalo: +20." |
| Mantener el RSH al día | Cambia tramo y hacinamiento | "Tu RSH está en el límite del tramo 2: si sube a 90%, quedas fuera." |
| Elegir región y tramo | Cambia el corte, no el puntaje | "Con tu puntaje, el tramo 2 tiene un corte 12 puntos menor que el tramo 3 en Valparaíso." |

Reglas que el asistente nunca rompe:

- No sugiere declarar personas, condiciones o datos que no sean ciertos. Cada sugerencia sobre el núcleo dice "solo si es real".
- Siempre muestra que el corte es del llamado anterior y que puede cambiar.
- Si ahorrar más ya casi no suma (sobre unas 160 UF de exceso), lo dice y no lo recomienda.
- Advierte cuando el monto sugerido supera el 40% de los ingresos que la persona declaró.

## Celular, código abierto y datos

La app llega al celular en dos pasos, con todo el código y los datos públicos, y usa una base de datos solo para lo privado.

### Cómo llega al celular

| Paso | Forma | Para qué |
| --- | --- | --- |
| 1. App web instalable (PWA) en GitHub Pages | Se instala desde el navegador y funciona sin internet; sin tiendas ni pagos | Lanzar rápido y medir si la gente la usa |
| 2. App híbrida con Capacitor en Google Play y App Store | La misma web empaquetada como app | Notificaciones de fin de mes y de llamados nuevos |

Una app nativa (React Native o Flutter) se descarta salvo que aparezca una necesidad específica del teléfono. Las tiendas cobran aproximadamente US$25 una vez (Google) y US$99 al año (Apple).

### Código abierto

El objetivo no es competir: cualquier app, fundación o municipalidad puede usar el código y los datos.

- Repositorio público en GitHub con la app, las reglas y los datos.
- Licencia del código: MIT para llegar a más gente, o AGPL-3.0 si se quiere que toda mejora siga abierta. Licencia de los datos: CC BY 4.0.
- Reglas como datos: puntajes, mínimos y fechas viven en reglas.json; un cambio de decreto o resolución se hace con un pull request.
- Pruebas con casos reales anonimizados: puntaje esperado frente al calculado.
- Guía para colaborar: cómo cargar cortes nuevos, reportar errores y validar cifras con el PDF oficial.

### Archivos y base de datos

| Datos | Dónde viven | Por qué |
| --- | --- | --- |
| Cortes, llamados, mínimos, reglas y UF | Archivos del repositorio: cortes.csv, llamados.csv, reglas.json, uf.csv | Públicos, revisables y con historial; son pocos, unos 500 cortes al año |
| Cuentas, planes, saldos anotados y avisos | Base de datos Postgres, por ejemplo Supabase, desde el paso a tiendas | Son privados y cambian seguido |

Cuando se aprueba un cambio en los archivos, una tarea automática lo copia a la base. Los datos de usuarios nunca van al repositorio. Hasta que existan cuentas, la app lee los archivos directamente y no necesita servidor.

Privacidad: sin cuenta, nada sale del teléfono de la persona. Con cuenta, se guardan solo los datos del cálculo, nunca el RUT ni las cartolas, y la persona puede borrar todo. Antes de lanzar hay que revisar la Ley 19.628 de protección de datos personales y su reforma.

Marca: la app debe decir siempre que es independiente, que no es del Minvu y que el puntaje es una estimación. No debe usar logos ni colores del Gobierno.

## De dónde salen los cortes y los llamados

Los cortes salen de las nóminas oficiales de seleccionados del Minvu, y los llamados de su calendario anual y de las resoluciones en el Diario Oficial.

**Cortes.** Después de cada llamado, el Minvu publica un PDF por tramo, modalidad y alternativa, por ejemplo [Seleccionados Tramo 2 Individual Adquisición Nacional 1-2026](https://www.minvu.gob.cl/wp-content/uploads/2026/05/Seleccionados__Tramo-2_Individual_Adquisicion_Nacional-1-2026.pdf). Cada región termina con su "PUNTAJE DE CORTE" y su "TOTAL REGIONAL".

1. Descargar los PDF del llamado.
2. Extraer con un script solo región, corte y total de seleccionados.
3. Revisar las cifras contra el PDF y cargarlas en cortes.csv con un pull request.

Las nóminas traen nombres y RUT: el script los descarta y nunca se guardan.

**Llamados.** El calendario anual del Minvu da los meses; la resolución de cada llamado da fechas exactas, mínimos de ahorro y fecha en que se mide el saldo. Una tarea diaria puede revisar el buscador de postulaciones de minvu.cl y el Diario Oficial y avisar cuando aparezca un llamado nuevo.

| Llamado | Estado al 11-12-2026 |
| --- | --- |
| Primero DS1 2026 | Resultados del 30-09-2026; últimos cortes disponibles |
| Segundo DS1 2026 | Cerró el 27-11-2026; resultados sin fecha, probablemente cerca de marzo de 2027 |
| Primero DS1 2027 | Sin fecha oficial; en 2026 fue del 16 al 30 de junio |
| Segundo DS1 2027 | Sin fecha oficial; en 2026 fue del 17 al 27 de noviembre |
| Tramo 4 2027 | Se anunció un segundo llamado con al menos 10.000 cupos |

## Cómo se programa

Hoy todo vive en un solo HTML. El primer trabajo de código es ordenarlo para que la lógica se pruebe sola y sirva igual en la web y en Android.

| Archivo | Contenido |
| --- | --- |
| index.html | Solo la estructura de las pantallas |
| styles.css | Estilos |
| app.js | Interfaz y eventos |
| calculo.js | Funciones puras sin pantalla: puntaje de ahorro, base, elegibilidad y recomendaciones. Reciben datos y devuelven números |
| reglas.json, cortes.csv, uf.csv | Datos, no código |

Flujo de trabajo, en orden:

1. **Separar el HTML** en esos archivos, sin cambiar lo que hace la app. Se deja el original intacto.
2. **Escribir pruebas** de calculo.js antes de agregar funciones. La primera es el caso real de Limache: debe dar 321 puntos. Se usa Vitest o el ejecutor de pruebas de Node.
3. **Montar el entorno:** Node.js, Vite como servidor de desarrollo con recarga en vivo, y git con repositorio en GitHub. Se puede pasar a TypeScript después para detectar errores en los cálculos.
4. **Hacer la PWA:** manifest.json, service worker (sw.js) que guarda los archivos para usar sin internet, íconos en varios tamaños, y revisión con Lighthouse.
5. **Empaquetar con Capacitor** para Android:
   - `npm i @capacitor/core @capacitor/cli @capacitor/android` y `npx cap init`.
   - `npx vite build` genera la carpeta dist.
   - `npx cap add android` crea el proyecto nativo; `npx cap sync` copia dist a Android; `npx cap open android` abre Android Studio.
   - Se prueba en el emulador y en un teléfono real: botón atrás, teclado numérico y modo sin internet.
6. **Firmar y publicar:** llave de firma (guardarla bien: sin ella no se puede actualizar la app), paquete AAB y subida a Google Play. Si la cuenta de desarrollador es personal, Google puede exigir una prueba cerrada con testers antes de publicar; verificar el requisito vigente.
7. **Automatizar con GitHub Actions:** pruebas en cada cambio y consulta diaria de la UF.

El día a día es editar JavaScript, probar en el navegador con Vite y hacer `sync` al emulador cuando haga falta. Casi no hay código en Kotlin o Java: solo si un plugin lo necesita.

## Hoja de ruta

&#91;embedded content: hoja de ruta · 4 etapas, 12 semanas\]

Cada etapa termina en una puerta que hay que cumplir antes de seguir; la primera se puede hacer ya sobre la versión actual.

## Riesgos, métricas y próximos pasos

El mayor riesgo es dar un puntaje o una recomendación equivocada a alguien que toma decisiones de ahorro con ella. Por eso cada regla se prueba contra casos reales antes de publicarse.

| Riesgo | Qué hacer |
| --- | --- |
| Cambia el reglamento o la resolución de un llamado | Reglas en reglas.json, con fecha de vigencia; revisar el Diario Oficial antes de cada llamado |
| Cortes desactualizados o mal copiados | Mostrar siempre de qué llamado son; doble revisión de cada carga |
| Falla la fuente de la UF | Último valor guardado y campo manual |
| La gente toma la estimación como oficial | Aviso visible en el resultado, no solo al pie |
| Recomendaciones que empujan a declarar datos falsos | Regla fija "solo si es real" y ninguna sugerencia sobre ingresos para bajar el RSH |
| Datos personales | Sin RUT ni cartolas; cuentas opcionales y borrables |

Métricas para saber si funciona:

- Personas que completan el cálculo, sobre las que lo empiezan (meta inicial: 60%).
- Personas que crean un plan de ahorro y vuelven al mes siguiente.
- Diferencia entre el puntaje estimado y el oficial, cuando los usuarios lo informen después del llamado (meta: menos de 5 puntos).

Próximos pasos:

- [x] Elegir la licencia del código: AGPL-3.0 (archivo LICENSE; los datos irían con CC BY 4.0, pendiente)
- [x] Crear el repositorio con la app actual y las reglas y cortes como datos (hoy privado: src/datos/reglas.json y cortes.json)
- [x] Agregar recomendaciones a la app (hecho el 11-12-2026)
- [x] Separar el HTML en index.html, styles.css, app.js y calculo.js (carpeta app/)
- [x] Escribir la prueba del caso Limache (321 puntos) y poner git en la carpeta
- [x] Agregar la UF diaria (SII, tarea de GitHub Actions) y su proyección a la app
- [ ] Cargar los cortes de todos los tramos y regiones del primer llamado 2026
- [ ] Publicar la PWA en GitHub Pages (la PWA ya se construye con `npm run build`)
- [ ] Probar el cálculo con 10 personas que ya postularon y conocen su puntaje oficial
