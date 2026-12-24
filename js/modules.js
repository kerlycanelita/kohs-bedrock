/**
 * The thirteen modules of the client's menu and the parts each one holds, in its own order, in English and in the words the menu
 * itself uses in Spanish. `x` marks what is still experimental there (`EXPERIMENTAL` in the client's menu). Written by `tools/modules.py`.
 */
const part = (en, does, es, hace, x) => ({ en: [en, does], es: [es, hace], x: Boolean(x) });

export const SHELVES = [
  { en: 'Game', es: 'Juego', holds: ['crystal', 'placing', 'feel', 'combat'] },
  { en: 'Screen', es: 'Pantalla', holds: ['hud', 'visual', 'servers', 'recorder'] },
  { en: 'FPS and PC', es: 'FPS y PC', holds: ['performance', 'engine', 'system', 'utilities', 'debug'] },
];

export const MODULES = {
  crystal: {
    tone: ['#e24dff', '#7a2bb0', '#f0a6ff'],
    en: ['Crystals and anchors', 'No click is lost in the middle of the explosions.'], es: ['Cristales y nexos', 'Que ningún clic se pierda entre explosiones.'],
    parts: [
      part('The click waits for the obsidian', 'you click too soon: it goes as your aim gets to it', 'El clic espera a la obsidiana', 'clicas antes de llegar: sale al tocarla con la mira', 1),
      part('The hit waits for the crystal', 'you hit too soon: your hit goes as it appears', 'El golpe espera al cristal', 'golpeas antes de tiempo: tu golpe sale cuando aparece', 1),
      part('The click waits for the anchor', 'charge it, blow it up and put the next one down, with no click lost', 'El clic espera al nexo', 'cargar, explotar y poner el siguiente, sin clics en falso', 1),
      part('The anchor lights up at once', 'you charge it and it shows charged already, as in Java', 'El nexo se enciende al momento', 'lo cargas y ya se ve cargado, como en Java', 1),
      part('The click waits for the blast', 'you click while the crystal or anchor is still blowing up: your click goes as soon as it is gone', 'El clic espera a la explosión', 'clicas y el cristal o el nexo aún explota: tu clic sale en cuanto se va', 1),
      part('Hit crystals up close', 'right up against it, your hit goes to the crystal and not the block, as in Java', 'Golpea pegado al cristal', 'pegado a él, tu golpe es para el cristal y no para el bloque, como en Java', 1),
      part('Crystals in a row', 'two in the same place: Geyser does not drop the second', 'Cristales seguidos', 'dos en el mismo sitio: Geyser no tira el segundo', 1),
      part('Charge and blow up in a row', 'two clicks on the same anchor: Geyser does not drop the second', 'Cargar y explotar seguido', 'dos clics al mismo nexo: Geyser no tira el segundo', 1),
      part('Light explosions', 'explosions with no smoke or sparks: more FPS', 'Explosiones ligeras', 'explosiones sin humo ni chispas: más FPS', 1),
    ],
  },
  placing: {
    tone: ['#ffa83d', '#a8501c', '#ffd08a'],
    en: ['Placing', 'Your click leaves as you press and lands where you look.'], es: ['Colocación', 'Tu clic sale al pulsar y cae donde miras.'],
    parts: [
      part('Placing like Java', 'holding the click, one every 200 ms, no flicker', 'Colocación como Java', 'mantener el clic, uno cada 200 ms, sin parpadeos'),
      part('Java XP', 'XP, pearls and potions on every click', 'XP Java', 'XP, perlas y pociones en cada clic'),
      part('Exact aim', 'you click the block you see, however fast you turn', 'Mira exacta', 'clicas el bloque que ves, aunque gires rápido', 1),
      part('The slot goes first', 'you change slot and click: the server already knows', 'La casilla va primero', 'cambias de casilla y clicas: el servidor ya lo sabe', 1),
    ],
  },
  feel: {
    tone: ['#b056ff', '#5b2fb8', '#cf9bff'],
    en: ['Mouse and inventory', 'Your mouse and keys, taken as you press them.'], es: ['Ratón e inventario', 'Tu ratón y tus teclas, tal como los pulsas.'],
    parts: [
      part('Raw Input Buffer', 'no press is lost between frames', 'Raw Input Buffer', 'ninguna pulsación se pierde entre cuadros'),
      part('Centered mouse', 'the pointer in the middle when a screen opens', 'Ratón centrado', 'el puntero al centro al abrir pantallas'),
      part('Fast inventory', 'the inventory opens instantly', 'Inventario rápido', 'el inventario se abre al instante', 1),
      part('No recipe book', 'the inventory without the recipe book', 'Sin libro de recetas', 'el inventario sin el libro de recetas', 1),
      part('Totem to the offhand', 'one key moves the totem to the offhand', 'Tótem a la otra mano', 'una tecla pasa el tótem a la otra mano', 1),
      part('Sprint Tweaks', 'you always sprint and the view does not stretch', 'Sprint Tweaks', 'siempre corres y la vista no se estira', 1),
      part('No Windows key', 'the Windows key does not take you out of the game', 'Sin tecla Windows', 'la tecla Windows no te saca del juego'),
    ],
  },
  combat: {
    tone: ['#ff4f70', '#8f1f45', '#ff9db0'],
    en: ['Combat', 'What happens in the fight, told as it happens.'], es: ['Combate', 'Lo que pasa en la pelea, dicho en el momento.'],
    parts: [
      part('Combo and reach', 'hits in a row, and from how far', 'Combo y alcance', 'golpes seguidos y a qué distancia'),
      part("Rival's totems", 'how many totems your rival uses', 'Tótems del rival', 'cuántos tótems gasta tu rival'),
      part('Combat sounds', 'a sound for each hit and totem', 'Sonidos de combate', 'un sonido por golpe y por tótem'),
      part('Totem alert', 'warns you if your offhand runs out of totems', 'Aviso de tótem', 'avisa si tu otra mano se queda sin tótem'),
      part('Armor alert', 'warns you when a piece is about to break', 'Aviso de armadura', 'avisa cuando una pieza se va a romper'),
      part('Active effects', 'your effects with the time they have left', 'Efectos activos', 'tus efectos con el tiempo que les queda', 1),
      part('Kit count', 'crystals, obsidian, pearls… you carry', 'Recuento del kit', 'cristales, obsidiana, perlas… que llevas', 1),
      part('Explosion on screen', 'from the hit on the crystal to its explosion, in ms', 'Explosión en pantalla', 'del golpe al cristal a su explosión, en ms', 1),
      part('Session stats', "today's kills, deaths and totems", 'Estadísticas de la sesión', 'bajas, muertes y tótems de hoy', 1),
    ],
  },
  hud: {
    tone: ['#ffd23f', '#9a6a12', '#ffe894'],
    en: ['HUD', 'Drag each piece where you want it, at the size you want.'], es: ['HUD', 'Arrastra cada pieza a su sitio, al tamaño que quieras.'],
    parts: [
      part('FPS on screen', 'your FPS and 1% low in the HUD', 'FPS en pantalla', 'tus FPS y el 1 % bajo en el HUD'),
      part('Real ping', 'your real ping with the server', 'Ping real', 'tu ping de verdad con el servidor'),
      part('CPS counter', 'your clicks per second in the HUD', 'Contador de CPS', 'tus clics por segundo en el HUD'),
      part('Keys on screen', 'the keys you press, in the HUD', 'Teclas en pantalla', 'las teclas que pulsas, en el HUD'),
      part('Clock and session', 'the time, and how long you have been in the world', 'Reloj y sesión', 'la hora y tu tiempo en el mundo'),
      part('Speedometer', 'how many blocks per second you go', 'Velocímetro', 'a cuántos bloques por segundo vas'),
      part('Armor and totems', 'your armor and totems on screen', 'Armadura y tótems', 'tu armadura y tus tótems en pantalla'),
      part('Living HUD', 'each piece with an icon of the game that moves with what happens', 'HUD con vida', 'cada pieza con un icono del juego que se mueve con lo que pasa', 1),
      part('Hide with F1', "the client's HUD hides along with the game's", 'Ocultar con F1', 'tu HUD del cliente se esconde con el del juego', 1),
    ],
  },
  visual: {
    tone: ['#ff8a4c', '#a13b2a', '#ffc09a'],
    en: ['Visual', 'See better.'], es: ['Visual', 'Ver mejor.'],
    parts: [
      part('Fullbright', 'everything lit up, caves too', 'Fullbright', 'todo iluminado, también las cuevas'),
      part('FOV Tweaks', 'a field of view past the 110 of the game: up to 130, or 155 with Unbound', 'FOV Tweaks', 'un campo de visión más allá del 110 del juego: hasta 130, o 155 con Unbound', 1),
      part('Zoom', 'brings the view closer while you hold the key', 'Zoom', 'acerca la vista mientras mantienes la tecla'),
      part('No rain', 'no rain or snow on screen', 'Sin lluvia', 'sin lluvia ni nieve en pantalla'),
      part('Fire Tweaks', 'lower flames, or none', 'Fire Tweaks', 'llamas más bajas o ninguna'),
      part('No particles', 'removes the particles you choose', 'Sin partículas', 'quita las partículas que elijas'),
      part('Smooth Players', 'other players move smoothly', 'Smooth Players', 'los demás jugadores se mueven suaves'),
      part('No bobbing or shaking', 'the view does not bob as you walk or shake as you are hurt', 'Sin balanceo ni temblor', 'la vista no se balancea al andar ni al recibir daño', 1),
    ],
  },
  servers: {
    tone: ['#7c8cff', '#3a3aa8', '#b9c2ff'],
    en: ['Servers', 'Getting in, staying in and knowing why you were thrown out.'], es: ['Servidores', 'Entrar, quedarte y saber por qué te sacaron.'],
    parts: [
      part('Player list', "the server's list with one key", 'Lista de jugadores', 'la lista del servidor con una tecla', 1),
      part('Disconnect reason', 'explains why a server took you out', 'Motivo de desconexión', 'explica por qué te sacó un servidor', 1),
      part('Join again', 'a button to go back to the last server', 'Volver a entrar', 'un botón para volver al último servidor', 1),
      part('Respawn button', 'if you die and the game does not show it, it brings it out', 'Botón de reaparecer', 'si mueres y el juego no lo enseña, lo saca', 1),
      part('Servers in the K menu', 'your list on the right: join another server without going to the menu', 'Servidores en el menú K', 'tu lista a la derecha: entras a otro servidor sin salir al menú', 1),
      part('Icons and tooltips as in Java', "each server's icon, message and players", 'Iconos y globos como en Java', 'el icono, el mensaje y los jugadores de cada servidor', 1),
      part('Direct join', 'without the 2 to 6 s web check before joining', 'Entrar directo', 'sin la prueba web de 2 a 6 s de antes de entrar', 1),
      part('Files in memory', 'shorter pauses as you go in and out of a server', 'Archivos en memoria', 'menos parones al entrar y salir de un servidor', 1),
    ],
  },
  recorder: {
    tone: ['#ff4f6d', '#8f1d3f', '#ffb0bd'],
    en: ['Game recorder', 'Record a fight and walk around inside it afterwards.'], es: ['Grabador de partidas', 'Graba una pelea y luego paséate por dentro.'],
    parts: [
      part('Recording HUD', 'a red light and the time on your screen, while it records', 'HUD de grabación', 'una luz roja y el tiempo en tu pantalla, mientras graba', 1),
      part('Watch a recording', 'following you, from your eyes or flying free; from ×0.1 to ×4', 'Ver una grabación', 'siguiéndote, desde tus ojos o volando libre; de ×0,1 a ×4', 1),
      part('Totems and deaths', 'marks on the timeline: jump from one to the next', 'Tótems y muertes', 'marcas en la línea de tiempo: salta de una a otra', 1),
      part('Only on your PC', 'what you type is never recorded', 'Solo en tu PC', 'lo que escribes no se graba nunca'),
    ],
  },
  performance: {
    tone: ['#4ade80', '#1c7a58', '#a3f5c0'],
    en: ['Performance', 'More frames, and all of them alike.'], es: ['Rendimiento', 'Más cuadros por segundo, y todos parejos.'],
    parts: [
      part('NVIDIA Reflex', 'less delay from the mouse to the screen', 'NVIDIA Reflex', 'menos retraso del ratón a la pantalla'),
      part('Real no-VSync', 'each frame to the screen without waiting', 'Sin VSync real', 'cada cuadro a la pantalla sin esperar'),
      part('Optimization', 'drops what is costly and barely seen', 'Optimización', 'quita lo caro que casi no se ve'),
      part('Full servers', 'more FPS with many people, signs and texts', 'Servidores llenos', 'más FPS con mucha gente, carteles y textos', 1),
      part('FPS in the menus', 'menus at fewer FPS: cooler PC', 'FPS en los menús', 'los menús a menos FPS: más fresco', 1),
      part('Still blocks', 'water, lava, fire and portals still: more FPS', 'Bloques sin animación', 'agua, lava, fuego y portales quietos: más FPS'),
      part('No inner faces', 'leaves without their inside faces: less to draw', 'Sin caras internas', 'las hojas sin sus caras de dentro: menos que dibujar', 1),
      part('No ray tracing', 'never Vibrant Visuals or Ray Tracing', 'Sin trazado de rayos', 'nunca Vibrant Visuals ni Ray Tracing', 1),
    ],
  },
  engine: {
    tone: ['#8fd14f', '#3f7a2a', '#cdf0a0'],
    en: ['Game engine', 'The same picture with less work for the game.'], es: ['Motor del juego', 'La misma imagen con menos trabajo para el juego.'],
    parts: [
      part('Light HUD', 'the game goes over its HUD 60 times a second, not in every frame', 'HUD ligero', 'el juego repasa su HUD 60 veces por segundo, no en cada cuadro', 1),
      part('Chunks fix', 'puts back the chunks the server does not send', 'Chunks fix', 'repone los chunks que el servidor no manda', 1),
      part('Shader cache', 'shaders kept, no hitches', 'Caché de sombreadores', 'los sombreadores guardados, sin tirones'),
      part('Fast memory', 'the game does not ask Windows twice for the same memory', 'Memoria rápida', 'el juego no pide dos veces la misma memoria a Windows', 1),
      part('Chunks that stay', 'a chunk that comes back as it was is not built again', 'Chunks que no se borran', 'un chunk que vuelve igual no se construye otra vez', 1),
      part('Freeze-free world change', 'does not make thousands of chunks the server never sends', 'Cambio de mundo sin congelón', 'no crea miles de chunks que el servidor no manda', 1),
      part('Instant world', 'the world shows as soon as it arrives', 'Mundo al instante', 'el mundo aparece en cuanto llega', 1),
      part('Quick menus', 'menus answer sooner, with and without animations', 'Menús directos', 'los menús responden antes, con y sin animaciones', 1),
      part('No screen animations', 'menus change with no transition', 'Sin animaciones de pantalla', 'los menús cambian sin transición', 1),
    ],
  },
  system: {
    tone: ['#45c0fa', '#1d5fa6', '#9adfff'],
    en: ['PC and network', 'Windows puts the game first, and you see how your connection does.'], es: ['PC y red', 'Windows pone el juego primero, y ves cómo va tu conexión.'],
    parts: [
      part('Game priority', 'graphics card, processor, power and memory: Windows serves the game before the rest', 'Prioridad del juego', 'gráfica, procesador, energía y memoria: Windows atiende antes al juego'),
      part('Steady network', 'a bigger buffer, and a Wi-Fi that looks for no networks while you play', 'Red estable', 'más búfer, y un Wi-Fi que no busca redes mientras juegas'),
      part('In the background', 'fewer FPS and less sound while the game is behind another window', 'En segundo plano', 'menos FPS y menos sonido con el juego detrás de otra ventana'),
      part('Server TPS', "the server's ticks per second", 'TPS del servidor', 'los ticks por segundo del servidor'),
      part('Packet loss', 'what gets lost on the way', 'Pérdida de paquetes', 'lo que se pierde por el camino'),
      part('Server answer', 'how long it takes to answer your clicks', 'Respuesta del servidor', 'cuánto tarda en contestar tus clics', 1),
      part('Frozen server alert', 'warns you when it stops answering', 'Aviso de servidor congelado', 'avisa cuando deja de contestar', 1),
    ],
  },
  utilities: {
    tone: ['#4fe3cf', '#1b7a78', '#a8f7ea'],
    en: ['Utilities', 'Small things you end up using every day.'], es: ['Utilidades', 'Cosas pequeñas que acabas usando a diario.'],
    parts: [
      part('Command hotkeys', 'keys that send your commands', 'Command Hotkeys', 'teclas que envían tus comandos'),
      part('Discord Rich Presence', 'your Discord profile says where you play', 'Discord Rich Presence', 'tu perfil de Discord dice dónde juegas', 1),
      part('KoHs Client title', 'the window is called KoHs Client', 'Título KoHs Client', 'la ventana se llama KoHs Client'),
      part('KoHs Client bridge', 'the launcher sees and changes your modules', 'Puente KoHs Client', 'el launcher ve y cambia tus módulos'),
      part('Mention alert', 'a sound if someone writes your name', 'Aviso de menciones', 'un sonido si escriben tu nombre', 1),
      part('Same settings in your accounts', 'your graphics and controls in all your accounts', 'Ajustes iguales en tus cuentas', 'tus gráficos y controles en todas tus cuentas', 1),
      part('Crash guard', 'if something in the game fails, it is skipped and you play on', 'Anticierre', 'si algo del juego falla, se salta y sigues jugando', 1),
    ],
  },
  debug: {
    tone: ['#c9c3d6', '#5d5670', '#efeaf7'],
    en: ['Debugging', 'Measures, to find out why something feels off.'], es: ['Depuración', 'Medidas, para saber por qué algo se siente raro.'],
    parts: [
      part('Ghost detector', 'counts the blocks the server takes back', 'Detector de fantasmas', 'cuenta los bloques que el servidor quita', 1),
      part('Hitch recorder', 'writes down every frame over 50 ms', 'Grabador de tirones', 'anota cada cuadro de más de 50 ms'),
      part('Meters', 'six of them: explosions, aim, mouse, inventory, joining and network', 'Medidores', 'seis: explosiones, mira, ratón, inventario, entrada y red'),
      part('Debug captures', 'each new function says whether it showed up right', 'Capturas de depuración', 'cada función nueva dice si apareció bien', 1),
    ],
  },
};
