# Ainhoa Villalba · Bikini Fitness

Web de Ainhoa Villalba, asesora de entrenamiento y nutrición deportiva y competidora de Bikini Fitness. Está pensada para quien busca un plan de entrenamiento o de nutrición, online o presencial en Zaragoza, y quiere conocerla, ver precios y escribirle por WhatsApp.

**Ver la web: [heo-80.github.io/ainhoafitness](https://heo-80.github.io/ainhoafitness/)**

| Oscuro | Claro |
|---|---|
| ![Portada en modo oscuro: Ainhoa bajo un foco de luz](img/page/portada-oscuro.webp) | ![Portada en modo claro: Ainhoa en un estudio luminoso](img/page/portada-claro.webp) |

<p>
  <img src="img/page/movil-oscuro.webp" width="260" alt="Portada en el móvil, en modo oscuro" />
  <img src="img/page/movil-claro.webp" width="260" alt="Portada en el móvil, en modo claro" />
</p>

## Concepto: «el escenario»

La web se plantea como una competición: fondo oscuro, un foco que se enciende y Ainhoa en el centro. La luz de escenario y el brillo de cristal de su logo son la firma visual, y el fucsia se reserva sobre todo para acciones, precios y su nombre. El modo claro lleva la misma idea a un estudio luminoso.

## Qué incluye

- Presentación, competición, servicios, método, packs con precios y productos recomendados.
- Vídeos de ejercicios que no se descargan hasta que se pulsan.
- Calculadora de IMC.
- Formulario que abre WhatsApp con el mensaje ya escrito. La web no guarda los datos ni cobra nada.
- Modo oscuro, por defecto, y modo claro. Se recuerda el que elija cada persona.

## Tecnologías

- **HTML, CSS y JavaScript**, sin frameworks ni proceso de compilación.
- **[GSAP](https://gsap.com) 3.15.1 con ScrollTrigger**, incluido en el repositorio, para el movimiento ligado al scroll.
- **View Transitions API**, para que el cambio de tema se abra en círculo desde el botón. Si el navegador no la admite, hace un fundido.
- **Google Fonts:** Bebas Neue, Montserrat y Allura.
- **GitHub Pages**, para publicarla desde `main`.

## Accesibilidad

Esto es lo que se ha probado y con qué resultado. Las pruebas automáticas solo detectan una parte de los problemas, así que no equivalen a una auditoría completa.

- **axe-core 4.14.1** (reglas WCAG 2.2 A y AA, y buenas prácticas): 0 fallos en oscuro y en claro, a 1440 y 390 px, con las pestañas, un vídeo y el menú móvil abiertos. Repetido sobre la web publicada.
- **Contraste:** los textos que axe no pudo decidir se revisaron midiendo los píxeles. El mínimo es 4,98:1 en texto normal y 4,62:1 en texto grande.
- **Teclado:** la página se recorre entera en los dos sentidos, con el foco siempre visible. Incluye pestañas, menú móvil, vídeos y formulario.
- **Movimiento reducido:** con `prefers-reduced-motion` no hay animaciones y todo el contenido se ve. También se ve sin JavaScript.

No se ha probado con lectores de pantalla.

### Lighthouse 13.9.1

Medido sobre la [web publicada](https://heo-80.github.io/ainhoafitness/) el 23/12/2026, en una sola pasada. El rendimiento varía un poco de una a otra.

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| Oscuro, móvil | 98 | 100 | 100 | 100 |
| Oscuro, ordenador | 99 | 100 | 100 | 100 |
| Claro, móvil | 96 | 100 | 100 | 100 |
| Claro, ordenador | 100 | 100 | 100 | 100 |

## Ver la web en local

```bash
git clone https://github.com/HEO-80/ainhoafitness.git
cd ainhoafitness
```

Abre `index.html` en el navegador. No hay que instalar nada; solo las fuentes necesitan conexión.

## Estructura

```
ainhoafitness/
├── index.html          Toda la página
├── css/styles.css      Estilos y los dos temas
├── js/
│   ├── main.js         Tema, menú, pestañas, vídeos, IMC y formulario
│   ├── escena.js       Movimiento con GSAP
│   └── vendor/         GSAP y ScrollTrigger
├── img/                Fotos, logos y productos
│   └── page/           Capturas de este README
├── video/              Clips de muestra y sus miniaturas
├── docs/
│   ├── FOTOS.md        Cómo cambiar cada foto: nombre, proporción y tamaño
│   ├── VIDEOS.md       Procedencia de los clips y cómo poner los de Ainhoa
│   └── …               Notas técnicas de los efectos de la versión anterior
├── LICENSE
└── README.md
```

## Créditos

Los vídeos de ejercicios son clips de muestra de [Pexels](https://www.pexels.com/license/). Las personas que aparecen no son Ainhoa ni tienen relación con ella.

| Clip | Autor |
|---|---|
| [Press de hombro en máquina](https://www.pexels.com/video/intense-workout-session-on-gym-equipment-32239223/) | Igor Vieira |
| [Salto a la comba](https://www.pexels.com/video/woman-jumping-rope-6389049/) | Tima Miroshnichenko |
| [Jalón al pecho](https://www.pexels.com/video/a-working-out-at-the-gym-5983521/) | thiha-soe-2746200 |
| [Curl de bíceps](https://www.pexels.com/video/a-woman-lifting-weights-6388424/) | Tima Miroshnichenko |

## Licencia

El **código** tiene licencia [MIT](LICENSE).

**Las fotos, el logo y la marca son de Ainhoa Villalba y no se pueden reutilizar.** La licencia MIT no los cubre, ni tampoco los textos de la web. Si aprovechas el código, sustitúyelos por los tuyos.

GSAP tiene su [propia licencia](https://gsap.com/standard-license), y los clips, la de Pexels.

---

Desarrollada por [HEO-80](https://github.com/HEO-80) con ayuda de [Claude Code](https://claude.com/claude-code).
