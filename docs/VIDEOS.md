# Vídeos de "Ejercicios básicos"

Son clips de muestra de Pexels. Las personas que salen no son Ainhoa ni tienen relación con ella, y así lo avisa el texto de la sección.

## Procedencia

| Ejercicio | Archivo en `video/` | Duración | Autor | Enlace |
|---|---|---|---|---|
| Press de hombro en máquina | `press-hombro-maquina.mp4` | 0:09 | Igor Vieira (@igorsix) | https://www.pexels.com/video/intense-workout-session-on-gym-equipment-32239223/ |
| Salto a la comba | `salto-comba.mp4` | 0:10 | Tima Miroshnichenko | https://www.pexels.com/video/woman-jumping-rope-6389049/ |
| Jalón al pecho | `jalon-al-pecho.mp4` | 0:11 | @thiha-soe-2746200 | https://www.pexels.com/video/a-working-out-at-the-gym-5983521/ |
| Curl de bíceps | `curl-biceps.mp4` | 0:13 | Tima Miroshnichenko | https://www.pexels.com/video/a-woman-lifting-weights-6388424/ |

- **Fuente:** Pexels, descargados el 23/12/2026.
- **Licencia:** [licencia de Pexels](https://www.pexels.com/license/). Uso gratuito, se pueden modificar y no obliga a citar al autor. No se puede dar a entender que las personas del clip recomiendan el servicio, ni revender los clips.
- **Cambios:** recortados en tiempo y encuadre, sin audio, MP4 H.264 a 1152 × 720. Cada miniatura (`.webp`) es un fotograma del propio clip.

## Poner un vídeo de Ainhoa

Pega el ID de YouTube en el `data-yt` de su tarjeta, en `index.html`:

```html
<button class="reel-btn" data-yt="dQw4w9WgXcQ" ...>
```

Con un ID real:

- se reproduce el de YouTube en lugar del clip;
- la miniatura pasa a ser la de YouTube;
- se oculta la duración del clip, porque ya no corresponde;
- cuando las cuatro tarjetas tienen ID, desaparece el aviso "Vídeos de muestra".

Mientras `data-yt` esté vacío o empiece por `REEMPLAZAR_`, se usa el clip de muestra. Si el ejercicio cambia, cambia también el título, la nota y el `aria-label`.
