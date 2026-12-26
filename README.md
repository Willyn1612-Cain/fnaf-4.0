# Cinco Noches en la Pizzería Fiesta — FNAF 4.0

![Animatrónicos y peluches del juego siguiendo el cursor con la mirada](docs/eye-tracking.webp)

**Cinco Noches en la Pizzería Fiesta** es un juego web de terror y vigilancia nocturna inspirado en *Five Nights at Freddy's 4*, hecho desde cero con **HTML, CSS y JavaScript puro**. No necesita instalación, dependencias ni compilación: abres el HTML y juegas.

- Cinco noches + **Custom Night** con IA ajustable por animatrónico.
- Oficina con dos puertas, dos luces, monitor de cámaras, ventilador y botón rojo.
- Cinco animatrónicos: **Freddy, Bonnie, Chica, Foxy y Golden Freddy**, dibujados como SVG generados por código.
- Peluches de escritorio que se pueden apretar y que **siguen el cursor con la mirada**, igual que los animatrónicos cuando aparecen en la puerta.
- Sonido generado en tiempo real con la Web Audio API (sin archivos de audio externos).
- Estética deliberadamente seca y granular: grano, viñeta suave, sombras duras y movimiento mecánico.

> Proyecto de fans, sin ánimo de lucro y sin relación oficial con Scott Cawthon ni con la saga *Five Nights at Freddy's*.

---

## Cómo jugar

1. Abre `index-Fnaf4.0.html` en tu navegador (Chrome, Edge o Firefox).
2. En el menú elige una noche con los botones **NOCHE 1–5** o **CUSTOM**, y pulsa **▶ JUGAR**.
3. Sobrevive desde las **12 AM** hasta las **6 AM** vigilando puertas, luces y cámaras… sin quedarte sin batería.

### Reglas básicas

- **Duración:** cada hora del juego dura 90 segundos reales; una noche completa son unos 9 minutos.
- **Batería:** empiezas con 100 %. Se gasta sola a un ritmo base de 0,10 %/s y 0,07 %/s extra por cada sistema activo: cada puerta cerrada, cada luz encendida y el monitor abierto. El ventilador **no** gasta batería.
- **Apagón:** si la batería llega a 0 %, las puertas se abren, se apaga todo y el monitor deja de funcionar. Unos 12 segundos después, Freddy ataca. En **Modo prueba** el apagón no te elimina.
- **Derrota:** cada ataque te dice quién te atrapó y por qué. Puedes pulsar **Reintentar** o volver al menú.
- **Victoria:** al llegar a las 6 AM ganas la noche y, de la 1 a la 4, puedes pasar directamente a la siguiente.

### Quién es quién y cómo se defiende

| Animatrónico | Dónde actúa | Qué hacer |
|---|---|---|
| **Bonnie** | Pasillo y **puerta izquierda** | Enciende la luz izquierda para verlo en la puerta y ciérrala antes de que entre. Si está en la puerta con la puerta abierta y subes el monitor, al bajarlo tienes un instante (≈0,9 s) para cerrar. |
| **Chica** | Pasillo y **puerta derecha** | Igual que Bonnie, pero en la puerta derecha. |
| **Foxy** | **Pirate Cove (CAM 1C)** y luego el Pasillo Oeste (CAM 2A) | Si no lo vigilas en CAM 1C, avanza por fases. Cuando corre por CAM 2A, cierra la puerta izquierda. Si la encuentra cerrada, golpea y te resta batería. |
| **Freddy** | Ruta derecha: Show Stage → Dining Area → Restrooms → East Hall → **East Hall Corner (CAM 4B)** | Cuando esté en CAM 4B, mantén cerrada la puerta derecha para que retroceda. Si está en 4B con la puerta derecha abierta mientras miras las cámaras, entra y ataca. |
| **Golden Freddy** | Póster de **CAM 2B (West Hall Corner)** y luego la oficina | Si aparece su póster en CAM 2B y bajas el monitor estando en esa cámara, se sentará en tu oficina. Vuelve a subir el monitor en menos de 5 segundos para que desaparezca. |

### Niveles de IA por noche

Cada animatrónico tiene un nivel de IA de 0 a 20. Los movimientos se deciden tirando un dado de 20 caras: el animatrónico se mueve o intenta entrar si el resultado es menor o igual que su nivel. Bonnie, Chica y Foxy lo intentan cada 5 segundos; Freddy, cada 3; Golden Freddy comprueba cada 10 segundos si aparece su póster.

| Noche | Freddy | Bonnie | Chica | Foxy | Golden Freddy |
|---|---:|---:|---:|---:|---:|
| 1 | 0 | 3 | 1 | 1 | 0 |
| 2 | 0 | 5 | 5 | 3 | 1 |
| 3 | 1 | 7 | 7 | 5 | 2 |
| 4 | 3 | 9 | 9 | 8 | 3 |
| 5 | 5 | 12 | 12 | 10 | 5 |
| Custom | 0 | 5 | 5 | 5 | 0 |

En **Custom Night** puedes subir o bajar cada nivel entre 0 y 20 desde **Personalización**.

---

## Controles

### Teclado

| Acción | Teclas por defecto | Con el monitor abierto |
|---|---|---|
| Puerta izquierda | `A` o `←` | — |
| Puerta derecha | `D` o `→` | — |
| Luz izquierda | `Q` | Cámara anterior |
| Luz derecha | `E` | Cámara siguiente |
| Monitor de cámaras | `Espacio` o `S` | Bajar el monitor |
| Pausa | `P` o `Esc` | `P` o `Esc` |

- Las teclas se pueden **reasignar** desde **Controles / Teclas** (en el menú o en la pausa). Cada acción admite dos teclas.
- Al reasignar: pulsa la nueva tecla, `Esc` cancela y `Retroceso`/`Suprimir` borra la asignación. No se permiten teclas duplicadas.
- Las teclas usan la **posición física** del teclado; en distribuciones distintas de QWERTY (por ejemplo AZERTY) conviene reasignarlas.
- **Restaurar por defecto** devuelve todas las teclas a la configuración original.

### Ratón

- **Botones `Puerta` y `Luz`** a cada lado de la oficina: mismos controles que el teclado.
- **`▲ CÁMARAS` / `▼ BAJAR MONITOR`** (abajo al centro): abre o cierra el monitor.
- **Mapa de cámaras**: haz clic en cualquier sala (CAM 1A, 1B, 1C, 2A, 2B, 3, 4A, 4B, 5, 6 o 7) para cambiar de cámara.
- **Botón rojo** (junto al ventilador): ejecuta la acción configurada en *Configuración → Botón rojo*.
- **Ventilador**: clic para encenderlo o apagarlo. Es solo ambiental.
- **Peluches del escritorio**: clic para apretarlos; chillan y se aplastan un instante.

### Configuración y personalización

- **Configuración:** volumen general, efectos y peluches; comportamiento del botón rojo y pantalla completa.
- **Botón rojo:**
  - *Rendirse* (por defecto): termina la partida sin susto.
  - *Terminar noche al instante*: gana la noche actual.
  - *Modo prueba*: no te eliminan los ataques y el botón rojo suma una hora; el apagón y los ataques solo muestran un aviso.
- **Personalización:** nivel de IA (0–20) de cada animatrónico y qué peluches aparecen en el escritorio.
- Los ajustes, las teclas, la noche elegida y la personalización se guardan en el `localStorage` del navegador.

---

## Efecto de mirada con el cursor

Mueve el cursor por la oficina y observa los ojos:

- **Peluches del escritorio:** los ojos y brillos de Freddy, Bonnie, Chica, Foxy y Golden Freddy siguen al puntero.
- **Animatrónicos en la puerta:** cuando enciendes la luz y aparece Bonnie o Chica, sus ojos también siguen al puntero.
- El movimiento es directo y acotado (unos pocos píxeles en coordenadas SVG), con una pequeña zona muerta para que no tiemble cuando el cursor está encima.
- El seguimiento no se aplica al fantasma del menú, a Golden Freddy en la oficina, al jumpscare ni a las caras de las cámaras.

La imagen de portada de este README muestra a los cinco animatrónicos y a los cinco peluches con el efecto aplicado.

---

## Estructura del proyecto

```text
Fnaf4.0/
├─ index-Fnaf4.0.html      Estructura de pantallas, oficina, puertas y monitor
├─ css/
│  ├─ style.css            Paleta, oficina, puertas, cámaras, grano y viñeta
│  └─ plushies.css         Estilos, twitch y squish de los peluches
├─ js/
│  ├─ audio.js             SoundManager: todos los sonidos con Web Audio API
│  ├─ plushies.js          SVG de los peluches, render en el escritorio y seguimiento de ojos
│  └─ game.js              Estados, IA, batería, puertas, luces, cámaras y rostros SVG
├─ docs/
│  └─ eye-tracking.webp    Lámina de personajes y peluches con seguimiento de mirada
└─ Audio.Js                Versión antigua del módulo de audio; el HTML no la carga
```

### Detalles técnicos

- **Sin dependencias:** no hay frameworks, bundlers ni `npm install`.
- **Bucle determinista:** la lógica corre con `setInterval` cada 100 ms usando tiempo real acotado (`dt` máximo de 0,5 s), con pausa que congela el tiempo y el audio.
- **Gráficos:** todos los personajes son SVG generados en `js/game.js` (`face()`) y `js/plushies.js` (`PLUSHIE_SVGS`); no hay sprites externos.
- **Audio:** `js/audio.js` sintetiza ventilador, puertas, luces, estática, marcha del torero, golpes, sustos y el chillido de los peluches.
- **Fuente:** `Press Start 2P` se carga desde Google Fonts; sin internet se usa `Courier New` como respaldo y el juego sigue funcionando.
- **Único archivo externo necesario:** ninguno. El juego funciona abriendo `index-Fnaf4.0.html` directamente desde el disco.

---

## Créditos y aviso

- Código, arte SVG y sonidos: proyecto propio de fans.
- Inspirado en *Five Nights at Freddy's 4*, creado por Scott Cawthon. Todos los personajes y nombres pertenecen a sus respectivos autores.
