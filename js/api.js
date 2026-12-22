/**
 * The KoHs API 2, whole: every function a mod can call, once, with what it does in English and in Spanish. Its signature is
 * written as in Rhai; the page turns it into Luau's (`tongue` in `apipage.js`). `tools/check-api.mjs` compares this file with
 * the client's own source and runs every sample in the client, so nothing here is made up and nothing is missing.
 */

// What a call gives, in each language.
const N = ['float', 'number'];
const I = ['int', 'number'];
const B = ['bool', 'boolean'];
const S = ['string', 'string'];
const L = ['array', 'table'];
const V = ['value', 'value'];

const f = (sign, gives, en, es) => ({ sign, gives, en, es });
const p = (en, es) => ({ p: { en, es } });
const fns = (...list) => ({ fns: list });
/** Rows of a table: its head first. Each cell is [en, es], or one text for both. */
const table = (head, ...rows) => ({ head, rows });
const code = (json) => ({ json });
/**
 * A mod of its own: `file` names it, `options`, `hud`, `icon` and `smooth` go into its manifest (shown with `manifest`), `files` are
 * the ones it brings (in `samples/<file>/`), `shows` is the picture the client drew.
 */
const sample = (file, rest) => ({ sample: { file, ...rest } });

export const SECTIONS = [
  {
    id: 'start', en: 'Your first mod', es: 'Tu primer mod',
    parts: [
      p('A mod is a folder with two text files. There is nothing to install and nothing to compile: any editor will do, Notepad too.',
        'Un mod es una carpeta con dos archivos de texto. No hay que instalar ni compilar nada: sirve cualquier editor, también el Bloc de notas.'),
      { steps: [
        ['Open the mods folder: in the launcher, <b>Mods</b> and <b>MODS FOLDER</b>.', 'Abre la carpeta de mods: en el launcher, <b>Mods</b> y <b>CARPETA DE MODS</b>.'],
        ['Make a folder inside it, say <code>my-mod</code>, with the two files below.', 'Crea dentro una carpeta, por ejemplo <code>mi-mod</code>, con los dos archivos de abajo.'],
        ['In the game press <b>K</b>, go to <b>MODS</b> and switch it on. From then on, each time you save the mod starts again there and then with what you changed.', 'En el juego pulsa <b>K</b>, ve a <b>MODS</b> y enciéndelo. Desde ahí, cada vez que guardes, el mod empieza de nuevo al momento con lo que cambiaste.'],
      ] },
      sample('first', {
        manifest: true, shows: 'hud',
        rhai: `fn on_draw(hud) {
    hud.rect(12, 12, 150, 40, "glass");
    hud.frame(12, 12, 150, 40, "violet", 2);
    hud.text(24, 17, \`\${fps().to_int()} FPS\`);
}`,
        luau: `function on_draw(hud)
    hud:rect(12, 12, 150, 40, "glass")
    hud:frame(12, 12, 150, 40, "violet", 2)
    hud:text(24, 17, math.floor(fps()) .. " FPS")
end`,
      }),
    ],
  },
  {
    id: 'life', en: 'When your code runs', es: 'Cuándo corre tu código',
    parts: [
      p('When the mod is switched on, the client runs its script from the top, once. After that it calls these five functions, if they are there. Write only the ones you need.',
        'Al encender el mod, el cliente ejecuta su script desde arriba, una vez. Después llama a estas cinco funciones, si están. Escribe solo las que necesites.'),
      fns(
        f('on_load()', null, 'Once, right after the top of the script.', 'Una vez, justo después de la parte de arriba del script.'),
        f('on_tick()', null, 'Twenty times a second while the mod is on, in menus too.', 'Veinte veces por segundo mientras el mod está encendido, también en los menús.'),
        f('on_draw(hud)', null, 'Twenty times a second while you play: in a world, with no screen open and the K menu closed. What you draw stays until the next call. It runs too while the GUI editor is open, so the player sees your parts where they place them.',
          'Veinte veces por segundo mientras juegas: en un mundo, sin pantallas abiertas y con el menú K cerrado. Lo que dibujas se queda hasta la siguiente llamada. También corre con el editor de GUI abierto, para que el jugador vea tus partes donde las pone.'),
        f('on_screen(ui)', null, 'About sixty times a second while your page shows in the K menu.', 'Unas sesenta veces por segundo mientras tu página se ve en el menú K.'),
        f('on_event(what, data)', null, 'When something happens in the game: a hit, a totem, a container that opens. <a href="#events">What it tells</a> has them all.', 'Cuando pasa algo en el juego: un golpe, un tótem, un contenedor que se abre. En <a href="#events">Lo que avisa</a> están todos.'),
      ),
      p('In Rhai the parameters have to be there even if you do not use them: an <code>on_draw()</code> without <code>hud</code> is never called.',
        'En Rhai los parámetros tienen que estar aunque no los uses: a un <code>on_draw()</code> sin <code>hud</code> no lo llama nadie.'),
      p('Twenty times a second is plenty for numbers and words. For something that glides, put <code>"smooth": true</code> in the manifest and <code>on_draw</code> runs sixty times a second.',
        'Veinte veces por segundo sobran para números y palabras. Para algo que se desliza, pon <code>"smooth": true</code> en el manifiesto y <code>on_draw</code> corre sesenta veces por segundo.'),
      { h: ['What the mod remembers', 'Lo que el mod recuerda'] },
      p('What you keep in <code>this</code> during one call is still there in the next, until the mod stops; for longer than that, <a href="#keep">save it</a>. In Rhai it is the only way, because its functions do not see the variables outside them. In Luau, a <code>local</code> at the top of the script works too.',
        'Lo que guardas en <code>this</code> en una llamada sigue ahí en la siguiente, hasta que el mod se para; para más tiempo, <a href="#keep">guárdalo</a>. En Rhai es la única forma, porque sus funciones no ven las variables de fuera. En Luau también sirve un <code>local</code> arriba del script.'),
      sample('remember', {
        shows: 'hud',
        rhai: `fn on_load() {
    this.best = 0.0;
}

fn on_tick() {
    let now = fps();
    if now > this.best {
        this.best = now;
    }
}

fn on_draw(hud) {
    hud.small(20, 20, \`Best so far: \${this.best.to_int()} FPS\`);
}`,
        luau: `function on_load()
    this.best = 0
end

function on_tick()
    this.best = math.max(this.best, fps())
end

function on_draw(hud)
    hud:small(20, 20, "Best so far: " .. math.floor(this.best) .. " FPS")
end`,
      }),
    ],
  },
  {
    id: 'read', en: 'Read the game', es: 'Leer el juego',
    parts: [
      fns(
        f('fps()', N, 'Frames a second, over the last second.', 'Cuadros por segundo, en el último segundo.'),
        f('playing()', B, 'You are in a world, with no screen open and the K menu closed.', 'Estás en un mundo, sin pantallas abiertas y con el menú K cerrado.'),
        f('in_world()', B, 'A world or a server is open.', 'Hay un mundo o un servidor abierto.'),
        f('time()', N, 'Seconds since the client started: for timers and for things that move.', 'Segundos desde que arrancó el cliente: para contar tiempo y para mover cosas.'),
        f('armor()', L, 'Your four pieces of armour, from head to feet; what each one holds is below. Empty outside a world.', 'Tus cuatro piezas de armadura, de la cabeza a los pies; lo que trae cada una está abajo. Vacía fuera de un mundo.'),
        f('totems()', I, 'The totems you carry, in the inventory and in the other hand.', 'Los tótems que llevas, en el inventario y en la otra mano.'),
        f('totem_in_hand()', B, 'Your other hand holds a totem.', 'Tu otra mano tiene un tótem.'),
        f('count(item)', I, 'How many of an item you carry, by the game\'s own name: <code>count("ender_pearl")</code>. The other hand counts too.', 'Cuántos llevas de un objeto, por su nombre en el juego: <code>count("ender_pearl")</code>. La otra mano también cuenta.'),
        f('effects()', L, 'The effects on you now; what each one holds is below.', 'Los efectos que tienes ahora; lo que trae cada uno está abajo.'),
        f('speed()', N, 'How fast you go over the ground, in blocks a second.', 'Lo rápido que vas por el suelo, en bloques por segundo.'),
        f('ping()', N, 'The round trip to the server, in milliseconds. −1 while it is not known, and in a world of your own.', 'La ida y vuelta al servidor, en milisegundos. −1 mientras no se sabe, y en un mundo tuyo.'),
        f('packet_loss()', N, 'Packets lost in the last ten seconds, in percent. −1 while it is not known.', 'Paquetes perdidos en los últimos diez segundos, en porcentaje. −1 mientras no se sabe.'),
        f('tps()', N, 'The server\'s ticks a second: 20 when it keeps up. −1 until there is enough to measure.', 'Los ticks por segundo del servidor: 20 cuando va al día. −1 hasta que hay bastante para medir.'),
        f('server()', S, 'The server, by the name you gave it in your list, or its address. Empty in a world of your own.', 'El servidor, por el nombre que le diste en tu lista, o su dirección. Vacío en un mundo tuyo.'),
        f('players()', L, 'The names in the server\'s list of players.', 'Los nombres de la lista de jugadores del servidor.'),
        f('player_name()', S, 'Your own name.', 'Tu nombre.'),
        f('screen()', S, 'The container that is open, by its name in the player\'s language: chest, furnace, hopper… Empty when there is none. It is there to be shown.', 'El contenedor que está abierto, por su nombre en el idioma del jugador: cofre, horno, tolva… Vacío si no hay ninguno. Sirve para enseñarlo.'),
        f('screen_id()', S, 'The same by a name that never changes, to compare: <code>"inventory"</code>, <code>"chest"</code>, <code>"furnace"</code>, <code>"anvil"</code>…', 'El mismo por un nombre que nunca cambia, para comparar: <code>"inventory"</code>, <code>"chest"</code>, <code>"furnace"</code>, <code>"anvil"</code>…'),
        f('language()', S, '<code>"en"</code> or <code>"es"</code>: the language the player chose in the client.', '<code>"en"</code> o <code>"es"</code>: el idioma que el jugador eligió en el cliente.'),
        f('version()', I, 'The KoHs API of this client: 2.', 'La KoHs API de este cliente: 2.'),
        f('log(text)', null, 'Writes a line in the client\'s log, up to 30 a minute. <code>print</code> does the same.', 'Escribe una línea en el registro del cliente, hasta 30 por minuto. <code>print</code> hace lo mismo.'),
      ),
      { h: ['In a fight', 'En una pelea'] },
      fns(
        f('combo()', I, 'Your hits in a row without being hit. Back to 0 three seconds after the last one.', 'Tus golpes seguidos sin que te den. Vuelve a 0 a los tres segundos del último.'),
        f('reach()', N, 'How far the last one reached, in blocks. 0 when it is not known.', 'Hasta dónde llegó el último, en bloques. 0 si no se sabe.'),
        f('cps()', L, 'Your clicks in the last second: <code>left</code> and <code>right</code>.', 'Tus clics del último segundo: <code>left</code> y <code>right</code>.'),
        f('rival()', L, 'Who you hit last, for half a minute: <code>hits</code> you landed, <code>totems</code> they used, and <code>dead</code>. Nothing when there is nobody: <code>()</code> in Rhai, <code>nil</code> in Luau.', 'A quien golpeaste por última vez, durante medio minuto: <code>hits</code> que le diste, <code>totems</code> que gastó y <code>dead</code>. Nada si no hay nadie: <code>()</code> en Rhai, <code>nil</code> en Luau.'),
        f('session()', L, 'Since you opened the game: <code>kills</code>, <code>deaths</code>, <code>totems</code> you used and <code>rival_totems</code>.', 'Desde que abriste el juego: <code>kills</code>, <code>deaths</code>, <code>totems</code> que gastaste y <code>rival_totems</code>.'),
      ),
      { h: ['A piece of armour', 'Una pieza de armadura'] },
      table([['Field', 'Campo'], ['What it holds', 'Qué trae']],
        ['<code>slot</code>', '<code>"head"</code>, <code>"chest"</code>, <code>"legs"</code>, <code>"feet"</code>'],
        ['<code>item</code>', ['Its name, such as <code>netherite_helmet</code>, <code>elytra</code> or <code>turtle_helmet</code>; empty with nothing on, or with something the client does not know.', 'Su nombre, como <code>netherite_helmet</code>, <code>elytra</code> o <code>turtle_helmet</code>; vacío si no llevas nada, o si es algo que el cliente no conoce.']],
        ['<code>left</code>, <code>max</code>', ['The durability it has left and the one it had when new. Both are 0 when it does not wear out.', 'La durabilidad que le queda y la que tenía nueva. Las dos son 0 si no se gasta.']]),
      p('The materials are <code>leather</code>, <code>chainmail</code>, <code>iron</code>, <code>golden</code>, <code>diamond</code>, <code>netherite</code> and <code>copper</code>, each followed by <code>_helmet</code>, <code>_chestplate</code>, <code>_leggings</code> or <code>_boots</code>.',
        'Los materiales son <code>leather</code>, <code>chainmail</code>, <code>iron</code>, <code>golden</code>, <code>diamond</code>, <code>netherite</code> y <code>copper</code>, cada uno seguido de <code>_helmet</code>, <code>_chestplate</code>, <code>_leggings</code> o <code>_boots</code>.'),
      sample('armour', {
        shows: 'hud',
        rhai: `// A bar for each piece that wears out; crimson when it is nearly gone.
fn on_draw(hud) {
    let y = 20;
    for piece in armor() {
        if piece.max > 0 {
            let part = piece.left.to_float() / piece.max.to_float();
            hud.bar(20, y, 120, 8, part, if part < 0.2 { "crimson" } else { "violet" });
        }
        y += 14;
    }
}`,
        luau: `-- A bar for each piece that wears out; crimson when it is nearly gone.
function on_draw(hud)
    local y = 20
    for _, piece in armor() do
        if piece.max > 0 then
            local part = piece.left / piece.max
            hud:bar(20, y, 120, 8, part, if part < 0.2 then "crimson" else "violet")
        end
        y += 14
    end
end`,
      }),
      { h: ['An effect', 'Un efecto'] },
      table([['Field', 'Campo'], ['What it holds', 'Qué trae']],
        ['<code>name</code>', ['The game\'s own: <code>speed</code>, <code>strength</code>, <code>fire_resistance</code>…', 'El del juego: <code>speed</code>, <code>strength</code>, <code>fire_resistance</code>…']],
        ['<code>level</code>', ['From 1.', 'Desde 1.']],
        ['<code>seconds</code>', ['What it has left. −1 when it never ends.', 'Lo que le queda. −1 si no se acaba.']],
        ['<code>color</code>', ['The one the game gives it, as <code>"#RRGGBB"</code>.', 'El que le da el juego, como <code>"#RRGGBB"</code>.']]),
      { h: ['The keys', 'Las teclas'] },
      fns(
        f('key_down(name)', B, 'That key is held down now.', 'Esa tecla está pulsada ahora.'),
        f('pressed(name)', B, 'That key went down since the last call. Held, it counts once.', 'Esa tecla se pulsó desde la última llamada. Si la mantienes, cuenta una vez.'),
      ),
      p('Both are always false while you are not playing, so a mod never sees what you type.', 'Las dos son siempre falsas mientras no juegas, así que un mod nunca ve lo que escribes.'),
      p('<code>"A"</code> to <code>"Z"</code>, <code>"0"</code> to <code>"9"</code>, <code>"F1"</code> to <code>"F24"</code>, <code>"SHIFT"</code>, <code>"CTRL"</code>, <code>"ALT"</code>, <code>"SPACE"</code>, <code>"TAB"</code>, <code>"CAPSLOCK"</code>; and the mouse: <code>"LMB"</code>, <code>"RMB"</code>, <code>"MMB"</code>, <code>"MOUSE4"</code>, <code>"MOUSE5"</code>. A mod can read them. Nothing here presses them.',
        'De <code>"A"</code> a <code>"Z"</code>, de <code>"0"</code> a <code>"9"</code>, de <code>"F1"</code> a <code>"F24"</code>, <code>"SHIFT"</code>, <code>"CTRL"</code>, <code>"ALT"</code>, <code>"SPACE"</code>, <code>"TAB"</code>, <code>"CAPSLOCK"</code>; y el ratón: <code>"LMB"</code>, <code>"RMB"</code>, <code>"MMB"</code>, <code>"MOUSE4"</code>, <code>"MOUSE5"</code>. Un mod puede leerlas. Nada de aquí las pulsa.'),
    ],
  },
  {
    id: 'events', en: 'What it tells you', es: 'Lo que avisa',
    parts: [
      p('With <code>on_event(what, data)</code> the client tells the mod what happens, in the order it happened. <code>what</code> is one of these words, and <code>data</code> brings the rest.',
        'Con <code>on_event(what, data)</code> el cliente le cuenta al mod lo que pasa, en el orden en que pasó. <code>what</code> es una de estas palabras, y <code>data</code> trae lo demás.'),
      table([['<code>what</code>', '<code>what</code>'], ['What happened', 'Qué pasó'], ['In <code>data</code>', 'En <code>data</code>']],
        ['<code>"hit"</code>', ['You hit somebody.', 'Golpeaste a alguien.'], '<code>combo</code>, <code>reach</code>'],
        ['<code>"hurt"</code>', ['Somebody or something hurt you.', 'Alguien o algo te hizo daño.'], ''],
        ['<code>"totem"</code>', ['You used a totem.', 'Gastaste un tótem.'], ''],
        ['<code>"rival_totem"</code>', ['Your rival used one.', 'Lo gastó tu rival.'], ''],
        ['<code>"kill"</code>', ['Your rival died.', 'Tu rival murió.'], ''],
        ['<code>"death"</code>', ['You died.', 'Moriste.'], ''],
        ['<code>"open"</code>', ['A container opened.', 'Se abrió un contenedor.'], ['<code>screen</code>, as <code>screen_id()</code> says it', '<code>screen</code>, como lo dice <code>screen_id()</code>']],
        ['<code>"close"</code>', ['It closed.', 'Se cerró.'], ''],
        ['<code>"join"</code>', ['You came into a world or a server.', 'Entraste a un mundo o a un servidor.'], '<code>server</code>'],
        ['<code>"leave"</code>', ['You left it.', 'Saliste de él.'], '']),
      sample('ring', {
        manifest: true, shows: 'hud', smooth: true,
        hud: [{ id: 'ring', name: 'Combo', width: 80, height: 80, x: 0.55, y: 0.45 }],
        rhai: `// Each hit fills the ring; it empties while you do not hit again.
fn on_load() {
    this.hits = 0;
    this.at = -9.0;
}

fn on_event(what, data) {
    if what == "hit" {
        this.hits = data.combo;
        this.at = time();
    }
}

fn on_draw(hud) {
    let left = 1.0 - (time() - this.at) / 3.0;
    if left > 0.0 && hud.begin("ring") {
        hud.circle(40, 40, 36, "glass");
        hud.circle(40, 40, 32, mix("crimson", "gold", left), 5, 0, 360.0 * left);
        hud.title(40, 27, "" + this.hits, "text", "center");
        hud.end();
    }
}`,
        luau: `-- Each hit fills the ring; it empties while you do not hit again.
function on_load()
    this.hits = 0
    this.at = -9
end

function on_event(what, data)
    if what == "hit" then
        this.hits = data.combo
        this.at = time()
    end
end

function on_draw(hud)
    local left = 1 - (time() - this.at) / 3
    if left > 0 and hud:begin("ring") then
        hud:circle(40, 40, 36, "glass")
        hud:circle(40, 40, 32, mix("crimson", "gold", left), 5, 0, 360 * left)
        hud:title(40, 27, "" .. this.hits, "text", "center")
        hud:finish()
    end
end`,
      }),
    ],
  },
  {
    id: 'draw', en: 'Draw', es: 'Dibujar',
    parts: [
      p('<code>hud</code> is the whole screen and <code>ui</code> is your page in the menu: both draw with these calls. Distances are in units of about one pixel on a 1080p screen, so a mod looks the same in any window. <code>x</code> grows to the right and <code>y</code> downwards, from the top left corner.',
        '<code>hud</code> es toda la pantalla y <code>ui</code> es tu página del menú: las dos dibujan con estas llamadas. Las distancias van en unidades de más o menos un píxel en una pantalla 1080p, así que un mod se ve igual en cualquier ventana. <code>x</code> crece hacia la derecha e <code>y</code> hacia abajo, desde la esquina de arriba a la izquierda.'),
      fns(
        f('hud.width', N, 'How wide the screen is: 1920 at 16:9.', 'El ancho de la pantalla: 1920 en 16:9.'),
        f('hud.height', N, 'How tall: about 1080, whatever the window.', 'El alto: unos 1080, sea como sea la ventana.'),
        f('hud.rect(x, y, w, h, color)', null, 'A filled box.', 'Una caja rellena.'),
        f('hud.frame(x, y, w, h, color[, width])', null, 'The outline of a box: 1 unit wide, or the width you give, from 0.5 to 8.', 'El borde de una caja: de 1 unidad de grueso, o el que des, de 0.5 a 8.'),
        f('hud.bar(x, y, w, h, part, color)', null, 'A dark track filled from the left. <code>part</code> goes from 0 to 1.', 'Un carril oscuro que se llena desde la izquierda. <code>part</code> va de 0 a 1.'),
        f('hud.line(x0, y0, x1, y1, color[, width])', null, 'A line from one point to the other: 1.5 units wide, or from 0.5 to 16.', 'Una línea de un punto a otro: de 1.5 unidades de grueso, o de 0.5 a 16.'),
        f('hud.glow(x, y, radius, color[, strength])', null, 'A soft light around a point. <code>strength</code> goes from 0 to 1, and is 0.6 if you leave it out.', 'Una luz suave alrededor de un punto. <code>strength</code> va de 0 a 1, y es 0.6 si no la pones.'),
        f('hud.poly(points, color)', null, 'A filled shape of 3 to 12 corners, all in one list: x0, y0, x1, y1…', 'Una figura rellena de 3 a 12 esquinas, todas en una lista: x0, y0, x1, y1…'),
        f('hud.circle(x, y, radius, color[, width[, from, to]])', null, 'A disc; with a <code>width</code> over 0, the ring around it. <code>from</code> and <code>to</code> leave only a part of it, in degrees: 0 is up, and it goes clockwise.', 'Un disco; con un <code>width</code> mayor que 0, el anillo que lo rodea. <code>from</code> y <code>to</code> dejan solo una parte, en grados: 0 es arriba, y va como el reloj.'),
        f('hud.round(x, y, w, h, radius, color)', null, 'A filled box with round corners.', 'Una caja rellena de esquinas redondas.'),
        f('hud.gradient(x, y, w, h, from, to[, down])', null, 'A box that goes from one colour to the other, from left to right; with <code>true</code>, from top to bottom.', 'Una caja que va de un color al otro, de izquierda a derecha; con <code>true</code>, de arriba abajo.'),
        f('hud.image(x, y, w, h, file[, opacity[, turn]])', B, 'A <a href="#files">picture of yours</a>, as solid as <code>opacity</code> says, from 0 to 1, and turned that many degrees around its middle. False if the mod does not have it.', 'Una <a href="#files">imagen tuya</a>, tan sólida como diga <code>opacity</code>, de 0 a 1, y girada esos grados sobre su centro. Falso si el mod no la tiene.'),
        f('hud.piece(x, y, w, h, file, from_x, from_y, from_w, from_h[, opacity])', B, 'Only a piece of a picture, by its own pixels: for a sheet with many drawings, or the frames of an animation.', 'Solo un trozo de una imagen, por sus propios píxeles: para una hoja con muchos dibujos, o los cuadros de una animación.'),
        f('hud.item(x, y, size, name)', null, 'One of the game\'s items, as in a slot; <a href="#page">their names</a> are with the page\'s pieces.', 'Un objeto del juego, como en una casilla; <a href="#page">sus nombres</a> están con las piezas de la página.'),
        f('hud.text(x, y, text[, color[, align[, fit]]])', null, 'Words, 18.5 units tall. <code>align</code> puts them to the <code>"left"</code>, <code>"center"</code> or <code>"right"</code> of <code>x</code>. With <code>fit</code>, a width, they take a smaller size and then more lines until they fit: a word is never cut.', 'Palabras, de 18.5 unidades de alto. <code>align</code> las pone a la izquierda (<code>"left"</code>), en el centro (<code>"center"</code>) o a la derecha (<code>"right"</code>) de <code>x</code>. Con <code>fit</code>, un ancho, bajan de tamaño y luego de línea hasta caber: una palabra nunca se corta.'),
        f('hud.small(x, y, text[, color[, align[, fit]]])', null, 'The same, 14 units tall.', 'Lo mismo, de 14 unidades.'),
        f('hud.title(x, y, text[, color[, align[, fit]]])', null, 'The same, 24 units tall.', 'Lo mismo, de 24 unidades.'),
      ),
      p('Things go over one another in the order you write them.', 'Las cosas se tapan en el orden en que las escribes.'),
      { h: ['To measure and to colour', 'Para medir y para colorear'] },
      fns(
        f('text_width(text[, size])', N, 'How wide those words come out. <code>size</code> is <code>"text"</code>, <code>"small"</code> or <code>"title"</code>.', 'Lo que miden de ancho esas palabras. <code>size</code> es <code>"text"</code>, <code>"small"</code> o <code>"title"</code>.'),
        f('image_size(file)', L, 'A picture\'s <code>width</code> and <code>height</code>, in its own pixels.', 'El <code>width</code> y el <code>height</code> de una imagen, en sus propios píxeles.'),
        f('mix(a, b, part)', S, 'A colour between two: the first at 0, the second at 1.', 'Un color entre dos: el primero en 0, el segundo en 1.'),
        f('hsv(hue, saturation, value)', S, 'A colour by its hue, from 0 to 360 and round again; the other two go from 0 to 1. <code>hsv(time() * 60, 1, 1)</code> is a rainbow.', 'Un color por su tono, de 0 a 360 y vuelta a empezar; los otros dos van de 0 a 1. <code>hsv(time() * 60, 1, 1)</code> es un arcoíris.'),
      ),
      { h: ['Colours', 'Colores'] },
      p('By name, or your own as <code>"#RRGGBB"</code>, or as <code>"#RRGGBBAA"</code> with its opacity.', 'Por su nombre, o el tuyo como <code>"#RRGGBB"</code>, o como <code>"#RRGGBBAA"</code> con su opacidad.'),
      { colors: [['text', '#F4EDFF'], ['violet', '#B45CFF'], ['purple', '#8A45E0'], ['magenta', '#D45CFF'], ['crimson', '#E0284E'], ['gold', '#FFC85C'], ['green', '#5CE08A'], ['silver', '#C9C3D6'], ['muted', '#B4A8C8'], ['dim', '#6C6080'], ['metal', '#3A3543'], ['black', '#050208'], ['glass', '#140823C7']] },
      sample('pulse', {
        shows: 'hud',
        rhai: `// Something alive: a shape, its light and a word under it.
fn on_draw(hud) {
    let beat = 0.5 + 0.5 * sin(time() * 3.0);
    let r = 14.0 + 4.0 * beat;
    hud.glow(80, 60, 60, "violet", beat);
    hud.poly([80, 60 - r, 80 + r, 60, 80, 60 + r, 80 - r, 60], "text");
    hud.small(80, 96, "still here", "muted", "center");
}`,
        luau: `-- Something alive: a shape, its light and a word under it.
function on_draw(hud)
    local beat = 0.5 + 0.5 * math.sin(time() * 3)
    local r = 14 + 4 * beat
    hud:glow(80, 60, 60, "violet", beat)
    hud:poly({80, 60 - r, 80 + r, 60, 80, 60 + r, 80 - r, 60}, "text")
    hud:small(80, 96, "still here", "muted", "center")
end`,
      }),
    ],
  },
  {
    id: 'files', en: 'An icon, pictures and sounds', es: 'Un icono, imágenes y sonidos',
    parts: [
      p('Put them beside your script and call them by their file\'s name.', 'Ponlos junto a tu script y llámalos por el nombre de su archivo.'),
      { h: ['The icon', 'El icono'] },
      p('A file called <code>icon.png</code> is your mod\'s icon: it takes the place of the enchanted book in the list of mods and at the head of its page. If yours has another name, say so in the manifest with <code>"icon"</code>. It is shown in a square; 16, 32 or 64 pixels a side look sharp.',
        'Un archivo llamado <code>icon.png</code> es el icono de tu mod: ocupa el lugar del libro encantado en la lista de mods y en la cabecera de su página. Si el tuyo se llama de otra forma, dilo en el manifiesto con <code>"icon"</code>. Se ve en un cuadrado; con 16, 32 o 64 píxeles de lado queda nítido.'),
      { shot: ['sample-mods', ['The MODS tab of the K menu. One of the three has an icon of its own.', 'La pestaña MODS del menú K. Uno de los tres tiene su propio icono.']] },
      { h: ['Pictures', 'Imágenes'] },
      p('PNG, with or without transparency, up to 1,024 pixels a side and 64 pictures. Drawn bigger, their pixels stay sharp, like the game\'s; drawn smaller, they are smoothed.',
        'PNG, con o sin transparencia, de hasta 1024 píxeles de lado y hasta 64 imágenes. Dibujadas más grandes, sus píxeles quedan nítidos, como los del juego; más pequeñas, se suavizan.'),
      p('Two kinds move: a <code>.gif</code>, and an <code>.avi</code> whose frames are JPEGs, which weighs less than half as much for something recorded. Draw them with <code>hud.image</code>, like the others: they begin when they come on the screen and play over and over, without sound. The page of KoHs Death Effects has one. ffmpeg makes it out of a video: <code>ffmpeg -i clip.mp4 -an -vf scale=640:-2,fps=30 -c:v mjpeg -q:v 6 clip.avi</code>',
        'Dos clases se mueven: un <code>.gif</code>, y un <code>.avi</code> cuyos cuadros son JPEG, que para algo grabado pesa menos de la mitad. Dibújalos con <code>hud.image</code>, como las demás: empiezan cuando aparecen en pantalla y se repiten, sin sonido. La página de KoHs Death Effects lleva uno. ffmpeg lo saca de un vídeo: <code>ffmpeg -i clip.mp4 -an -vf scale=640:-2,fps=30 -c:v mjpeg -q:v 6 clip.avi</code>'),
      { h: ['Sounds', 'Sonidos'] },
      fns(f('play_sound(file[, volume])', B, 'Plays one of yours, over the game\'s, as loud as <code>volume</code> says, from 0 to 1. Up to twenty a second. False if the mod does not have it or the game could not take it.', 'Pone uno tuyo, encima de los del juego, con el <code>volume</code> que digas, de 0 a 1. Hasta veinte por segundo. Falso si el mod no lo tiene o el juego no pudo tomarlo.')),
      p('An <code>.ogg</code> (Vorbis), or a <code>.wav</code> of 16 bits of up to a minute; 2 MB each.', 'Un <code>.ogg</code> (Vorbis), o un <code>.wav</code> de 16 bits de hasta un minuto; 2 MB cada uno.'),
      sample('gem', {
        manifest: true, shows: 'hud', smooth: true, icon: 'gem.png', files: ['gem.png', 'ding.wav'],
        rhai: `// Press G: the gem turns once and rings.
fn on_load() {
    this.at = -9.0;
}

fn on_tick() {
    if pressed("G") {
        this.at = time();
        play_sound("ding.wav", 0.7);
    }
}

fn on_draw(hud) {
    let age = time() - this.at;
    let turn = if age < 0.8 { age / 0.8 * 360.0 } else { 0.0 };
    hud.glow(80, 80, 72, "violet", 0.5);
    hud.image(32, 32, 96, 96, "gem.png", 1, turn);
}`,
        luau: `-- Press G: the gem turns once and rings.
function on_load()
    this.at = -9
end

function on_tick()
    if pressed("G") then
        this.at = time()
        play_sound("ding.wav", 0.7)
    end
end

function on_draw(hud)
    local age = time() - this.at
    local turn = if age < 0.8 then age / 0.8 * 360 else 0
    hud:glow(80, 80, 72, "violet", 0.5)
    hud:image(32, 32, 96, 96, "gem.png", 1, turn)
end`,
      }),
    ],
  },
  {
    id: 'keep', en: 'Keep things for tomorrow', es: 'Guardar para mañana',
    parts: [
      p('What you save is there the next time the game opens. Each mod has its own values and cannot see another\'s.', 'Lo que guardas sigue ahí la próxima vez que abras el juego. Cada mod tiene sus valores y no ve los de otro.'),
      fns(
        f('save(key, value)', B, 'Keeps a number, a text or a true or false under that name: lowercase letters, digits, <code>_</code> and <code>-</code>, up to 32. Saving nothing, <code>()</code> or <code>nil</code>, forgets it. False when it does not fit: up to 64 values, and texts of up to 1,000 characters.', 'Guarda un número, un texto o un verdadero o falso con ese nombre: minúsculas, cifras, <code>_</code> y <code>-</code>, hasta 32. Guardar nada, <code>()</code> o <code>nil</code>, lo olvida. Falso si no cabe: hasta 64 valores, y textos de hasta 1000 letras.'),
        f('load(key)', V, 'What was saved under that name, or nothing: <code>()</code> in Rhai, <code>nil</code> in Luau.', 'Lo que se guardó con ese nombre, o nada: <code>()</code> en Rhai, <code>nil</code> en Luau.'),
      ),
      sample('record', {
        shows: 'hud',
        rhai: `// The totems you have used since you have this mod.
fn on_event(what, data) {
    if what == "totem" {
        save("used", (load("used") ?? 0) + 1);
    }
}

fn on_draw(hud) {
    hud.item(20, 20, 32, "totem");
    hud.text(62, 26, \`\${load("used") ?? 0} used so far\`);
}`,
        luau: `-- The totems you have used since you have this mod.
function on_event(what, data)
    if what == "totem" then
        save("used", (load("used") or 0) + 1)
    end
end

function on_draw(hud)
    hud:item(20, 20, 32, "totem")
    hud:text(62, 26, (load("used") or 0) .. " used so far")
end`,
      }),
    ],
  },
  {
    id: 'parts', en: 'Parts the player moves', es: 'Partes que el jugador mueve',
    parts: [
      p('Declare a part in the manifest and the player puts it where they like: in the K menu, under <b>GUI EDITOR</b>, they drag it, change its size and right-click it for its options. You draw it from its own corner, as if there were nothing else.',
        'Declara una parte en el manifiesto y el jugador la pone donde quiera: en el menú K, en <b>GUI EDITOR</b>, la arrastra, le cambia el tamaño y con clic derecho ve sus opciones. Tú la dibujas desde su propia esquina, como si no hubiera nada más.'),
      fns(
        f('hud.begin(id)', B, 'From here on everything goes inside that part: 0, 0 is its corner, and it takes the size the player gave it. False if the manifest has no such part.', 'Desde aquí todo va dentro de esa parte: 0, 0 es su esquina, y toma el tamaño que le dio el jugador. Falso si el manifiesto no la tiene.'),
        f('hud.end()', null, 'Back to the whole screen. In Luau it is <code>hud:finish()</code>, because <code>end</code> is a word of the language.', 'Vuelta a toda la pantalla. En Luau es <code>hud:finish()</code>, porque <code>end</code> es una palabra del lenguaje.'),
      ),
      table([['In <code>hud</code>', 'En <code>hud</code>'], ['What it is', 'Qué es']],
        ['<code>id</code>', ['What <code>hud.begin</code> calls it.', 'Como la llama <code>hud.begin</code>.']],
        ['<code>name</code>', ['What the editor calls it, up to 32 characters.', 'Como la llama el editor, hasta 32 letras.']],
        ['<code>width</code>, <code>height</code>', ['Its size: up to 1200 by 800. Draw inside it, because that box is what the player drags.', 'Su tamaño: hasta 1200 por 800. Dibuja dentro, porque esa caja es lo que el jugador arrastra.']],
        ['<code>x</code>, <code>y</code>', ['Where its corner starts, from 0 to 1 of the screen.', 'Dónde empieza su esquina, de 0 a 1 de la pantalla.']],
        ['<code>options</code>', ['Up to six of your options for the right click: switches, and choices of up to four. The rest stay on the mod\'s page.', 'Hasta seis de tus opciones para el clic derecho: interruptores, y elecciones de hasta cuatro. Las demás se quedan en la página del mod.']]),
      sample('totems', {
        manifest: true, shows: 'hud',
        hud: [{ id: 'count', name: 'Totems', width: 96, height: 40, x: 0.02, y: 0.3 }],
        rhai: `fn on_draw(hud) {
    if hud.begin("count") {
        hud.rect(0, 0, 96, 40, "glass");
        hud.text(12, 7, "" + totems(), if totem_in_hand() { "gold" } else { "text" });
        hud.small(84, 9, "totems", "muted", "right");
        hud.end();
    }
}`,
        luau: `function on_draw(hud)
    if hud:begin("count") then
        hud:rect(0, 0, 96, 40, "glass")
        hud:text(12, 7, "" .. totems(), if totem_in_hand() then "gold" else "text")
        hud:small(84, 9, "totems", "muted", "right")
        hud:finish()
    end
end`,
      }),
    ],
  },
  {
    id: 'options', en: 'Options', es: 'Opciones',
    parts: [
      p('An option is something the player decides. The menu draws them on your mod\'s page and keeps them; your script reads them. Up to sixteen.',
        'Una opción es algo que decide el jugador. El menú las dibuja en la página de tu mod y las guarda; tu script las lee. Hasta dieciséis.'),
      fns(f('option(id)', V, 'What the player chose, or the default. A change arrives in the next call, without starting the mod again. An id the manifest does not have gives <code>()</code> in Rhai and <code>nil</code> in Luau.', 'Lo que eligió el jugador, o lo que trae de fábrica. Un cambio llega en la siguiente llamada, sin reiniciar el mod. Un id que no está en el manifiesto da <code>()</code> en Rhai y <code>nil</code> en Luau.')),
      table([['Kind', 'Tipo'], ['In the manifest', 'En el manifiesto'], ['<code>option(id)</code>', '<code>option(id)</code>']],
        [['A switch', 'Un interruptor'], '<code>"type": "toggle"</code>', ['true or false', 'verdadero o falso']],
        [['A choice', 'Una elección'], ['<code>"choices": [ … ]</code>, up to 8', '<code>"choices": [ … ]</code>, hasta 8'], ['its place in the list, from 0, in Luau too', 'su sitio en la lista, desde 0, también en Luau']],
        [['A number', 'Un número'], '<code>"min"</code>, <code>"max"</code>, <code>"step"</code>', ['the number', 'el número']],
        [['A colour', 'Un color'], '<code>"type": "color"</code>', '<code>"#RRGGBB"</code>']),
      p('Each one also takes <code>name</code> (40 characters), <code>hint</code> (a line under it, 120) and <code>default</code>.', 'Cada una lleva además <code>name</code> (40 letras), <code>hint</code> (una línea debajo, 120) y <code>default</code>.'),
      sample('greeting', {
        manifest: true, shows: 'hud',
        options: [
          { id: 'show', name: 'Show it', type: 'toggle', default: true },
          { id: 'words', name: 'What it says', choices: ['Hello', 'Good luck'], default: 1 },
          { id: 'height', name: 'Height', min: 0, max: 1000, step: 10, default: 40 },
          { id: 'ink', name: 'Colour', type: 'color', default: '#D45CFF' },
        ],
        rhai: `fn on_draw(hud) {
    if option("show") {
        let words = ["Hello", "Good luck"];
        hud.title(20, option("height"), words[option("words")], option("ink"));
    }
}`,
        luau: `local WORDS = {[0] = "Hello", "Good luck"}

function on_draw(hud)
    if option("show") then
        hud:title(20, option("height"), WORDS[option("words")], option("ink"))
    end
end`,
      }),
    ],
  },
  {
    id: 'page', en: 'A page of your own', es: 'Una página tuya',
    parts: [
      p('With <code>on_screen(ui)</code> the mod draws its own page in the K menu, in place of the list of options. <code>ui</code> draws like <code>hud</code>, and it also has the pointer, the menu\'s own pieces and widgets tied to your options.',
        'Con <code>on_screen(ui)</code> el mod dibuja su propia página en el menú K, en lugar de la lista de opciones. <code>ui</code> dibuja como <code>hud</code>, y además tiene el puntero, las piezas del menú y controles atados a tus opciones.'),
      p('It measures <code>ui.width</code> by <code>ui.height</code>: about 700 by 380 in a small window, more in a big one. Place everything from those two numbers, in each call.',
        'Mide <code>ui.width</code> por <code>ui.height</code>: unos 700 por 380 en una ventana pequeña, más en una grande. Coloca todo a partir de esos dos números, en cada llamada.'),
      { h: ['The pointer', 'El puntero'] },
      fns(
        f('ui.mouse_x', N, 'Where the pointer is, across. −1 when it is off the page.', 'Dónde está el puntero, a lo ancho. −1 si está fuera de la página.'),
        f('ui.mouse_y', N, 'And down.', 'Y a lo alto.'),
        f('ui.mouse_down', B, 'The main button is held.', 'El botón principal está pulsado.'),
        f('ui.hover(x, y, w, h)', B, 'The pointer is in that box.', 'El puntero está en esa caja.'),
        f('ui.clicked(x, y, w, h)', B, 'There was a click in that box since the last call. The first one to ask takes it.', 'Hubo un clic en esa caja desde la última llamada. Se lo queda el primero que pregunta.'),
      ),
      { h: ['Controls tied to an option', 'Controles atados a una opción'] },
      p('Each one draws the option by its id, answers the pointer and gives true in the call in which the player changes it. What changes is kept for you.', 'Cada uno dibuja la opción por su id, responde al puntero y da verdadero en la llamada en que el jugador la cambia. Lo que cambia se guarda solo.'),
      fns(
        f('ui.toggle(x, y, w, id)', B, 'A switch with its name.', 'Un interruptor con su nombre.'),
        f('ui.choices(x, y, w, id)', B, 'Its name and a button for each choice, three in a row.', 'Su nombre y un botón por cada elección, tres por fila.'),
        f('ui.slider(x, y, w, id)', B, 'Its name, the number and a track to drag.', 'Su nombre, el número y un carril para arrastrar.'),
        f('ui.colors(x, y, w, id)', B, 'A whole palette: a square to choose the shade, a bar for the hue, and Minecraft\'s sixteen dyes at hand.', 'Una paleta completa: un cuadro para elegir el tono, una barra para el color y los dieciséis tintes de Minecraft a mano.'),
        f('ui.value(id)', V, 'The option now, with what this page has just changed.', 'La opción ahora, con lo que esta página acaba de cambiar.'),
        f('ui.set(id, value)', B, 'Changes an option. True if it was different.', 'Cambia una opción. Verdadero si era distinta.'),
        f('ui.toggle_height', N, 'What a switch takes: 52.', 'Lo que ocupa un interruptor: 52.'),
        f('ui.slider_height', N, 'What a slider takes: 58.', 'Lo que ocupa un deslizador: 58.'),
        f('ui.choices_height(id)', N, 'What those choices take, to place what goes under them.', 'Lo que ocupan esas elecciones, para colocar lo que va debajo.'),
        f('ui.colors_height(w)', N, 'What a palette of that width takes.', 'Lo que ocupa una paleta de ese ancho.'),
      ),
      { h: ['The menu\'s pieces', 'Las piezas del menú'] },
      fns(
        f('ui.button(x, y, w, h, label)', B, 'A button. True in the call in which it is pressed.', 'Un botón. Verdadero en la llamada en que se pulsa.'),
        f('ui.plate(x, y, w, h[, lit])', null, 'A plate of the menu\'s metal, which lights up under the pointer. <code>lit</code> goes from 0 to 1.', 'Una placa del metal del menú, que se ilumina bajo el puntero. <code>lit</code> va de 0 a 1.'),
        f('ui.lamp(x, y, on)', null, 'The menu\'s lamp, centred on that point.', 'La lámpara del menú, centrada en ese punto.'),
        f('ui.doll(x, y, w, h[, look_x, look_y])', null, 'A player in 3D, Zyme, who looks at the pointer or at the point you give.', 'Un jugador en 3D, Zyme, que mira al puntero o al punto que le des.'),
        f('ui.crystal(x, y, size[, base])', null, 'The end crystal, turning, in the colours a mod gave it. With <code>false</code> it goes without its base.', 'El cristal del End, girando, con los colores que le dio un mod. Con <code>false</code> va sin su base.'),
      ),
      p('Items: <code>totem</code>, <code>ender_pearl</code>, <code>end_crystal</code>, <code>golden_apple</code>, <code>diamond_sword</code>, <code>netherite_sword</code>, <code>diamond_helmet</code>, <code>diamond_chestplate</code>, <code>diamond_leggings</code>, <code>diamond_boots</code>, <code>experience_bottle</code>, <code>arrow</code>, <code>cobweb</code>, <code>obsidian</code>, <code>crying_obsidian</code>, <code>glowstone</code>, <code>respawn_anchor</code>, <code>tnt</code>.',
        'Objetos: <code>totem</code>, <code>ender_pearl</code>, <code>end_crystal</code>, <code>golden_apple</code>, <code>diamond_sword</code>, <code>netherite_sword</code>, <code>diamond_helmet</code>, <code>diamond_chestplate</code>, <code>diamond_leggings</code>, <code>diamond_boots</code>, <code>experience_bottle</code>, <code>arrow</code>, <code>cobweb</code>, <code>obsidian</code>, <code>crying_obsidian</code>, <code>glowstone</code>, <code>respawn_anchor</code>, <code>tnt</code>.'),
      sample('painter', {
        manifest: true, shows: 'page',
        options: [
          { id: 'on', name: 'Paint the crystal', type: 'toggle', default: true },
          { id: 'ink', name: 'Colour', type: 'color', default: '#5CE08A' },
          { id: 'spin', name: 'Spin', min: 0, max: 5, step: 0.5, default: 1 },
        ],
        rhai: `// The crystal in one colour: a page to choose it, and the game follows.
fn on_tick() {
    if option("on") {
        let ink = option("ink");
        crystal_colors(ink, ink, "#FFFFFF");
        crystal_motion(option("spin"), 1, 1);
    } else {
        crystal_colors("", "", "");
        crystal_motion(1, 1, 1);
    }
}

fn on_screen(ui) {
    let w = min(ui.width * 0.55, 420.0);
    let y = 12.0;
    ui.toggle(12, y, w, "on");
    y += ui.toggle_height + 16.0;
    // What hangs from the switch folds away while it is off.
    if ui.value("on") {
        ui.colors(12, y, w, "ink");
        y += ui.colors_height(w) + 16.0;
        ui.slider(12, y, w, "spin");
        y += ui.slider_height + 12.0;
    }
    if !crystal_ready() {
        ui.small(12, y, "It shows after you restart the game", "muted", "left", w);
    }
    ui.crystal(w + 40.0, 10, min(ui.width - w - 60.0, ui.height - 40.0));
}`,
        luau: `-- The crystal in one colour: a page to choose it, and the game follows.
function on_tick()
    if option("on") then
        local ink = option("ink")
        crystal_colors(ink, ink, "#FFFFFF")
        crystal_motion(option("spin"))
    else
        crystal_colors("", "", "")
        crystal_motion(1)
    end
end

function on_screen(ui)
    local w = math.min(ui.width * 0.55, 420)
    local y = 12
    ui:toggle(12, y, w, "on")
    y += ui.toggle_height + 16
    -- What hangs from the switch folds away while it is off.
    if ui:value("on") then
        ui:colors(12, y, w, "ink")
        y += ui:colors_height(w) + 16
        ui:slider(12, y, w, "spin")
        y += ui.slider_height + 12
    end
    if not crystal_ready() then
        ui:small(12, y, "It shows after you restart the game", "muted", "left", w)
    end
    ui:crystal(w + 40, 10, math.min(ui.width - w - 60, ui.height - 40))
end`,
      }),
    ],
  },
  {
    id: 'crystals', en: 'Crystals and explosions', es: 'Cristales y explosiones',
    parts: [
      p('These change what you see and hear, on your screen alone: nothing is sent to the server. They last while your mod runs; when it stops, the game gets its own back. There is one crystal for all the mods, and the last to ask wins.',
        'Cambian lo que ves y oyes, solo en tu pantalla: al servidor no se le envía nada. Duran mientras tu mod corre; al parar, el juego recupera lo suyo. Hay un cristal para todos los mods, y gana el último que pide.'),
      fns(
        f('crystal_colors(core, inner, outer)', null, 'Paints its three layers: the core, the glass inside and the glass outside. <code>"#RRGGBB"</code> covers most of the game\'s colour, <code>"#RRGGBBAA"</code> says how much, and <code>""</code> leaves that layer alone.', 'Pinta sus tres capas: el núcleo, el vidrio de dentro y el de fuera. <code>"#RRGGBB"</code> cubre casi todo el color del juego, <code>"#RRGGBBAA"</code> dice cuánto, y <code>""</code> deja esa capa como está.'),
        f('crystal_motion(spin, float_speed, float_height)', null, 'How it moves, compared with the game: 1 is the same, 0 is still, 2 is double. Up to 5, 5 and 3. In Luau the last two can be left out.', 'Cómo se mueve, comparado con el juego: 1 es igual, 0 es quieto, 2 es el doble. Hasta 5, 5 y 3. En Luau los dos últimos se pueden omitir.'),
        f('crystal_ready()', B, 'The game is drawing the crystal through the client, so yours shows. It can be false with a resource pack that brings its own crystal, until the player opens the game again: say so then.', 'El juego dibuja el cristal a través del cliente, así que el tuyo se ve. Puede ser falso con un paquete de recursos que trae su propio cristal, hasta que el jugador vuelve a abrir el juego: entonces dilo.'),
        f('explosion_sound(file[, volume])', B, 'Plays a sound of yours in place of the game\'s explosions: an <code>.ogg</code> or a <code>.wav</code> of up to 2 MB, beside your script. <code>volume</code> goes from 0 to 1, and <code>""</code> gives the game\'s back. False if the file is not there.', 'Pone un sonido tuyo en lugar de las explosiones del juego: un <code>.ogg</code> o un <code>.wav</code> de hasta 2 MB, junto a tu script. <code>volume</code> va de 0 a 1, y <code>""</code> devuelve el del juego. Falso si el archivo no está.'),
        f('crystal_glow(strength[, color])', null, 'Retired. Old mods may still call it, but it draws nothing.', 'Retirada. Los mods viejos pueden seguir llamándola, pero no dibuja nada.'),
      ),
    ],
  },
  {
    id: 'inventory', en: 'Inventory', es: 'Inventario',
    parts: [
      fns(
        f('inventory_scale(percent)', null, 'The size of the inventory and of every container, from 50 to 200. Each slot stays where you click.', 'El tamaño del inventario y de todos los contenedores, de 50 a 200. Cada casilla queda donde haces clic.'),
        f('inventory_tint(color)', null, 'Paints the panels and the slots, never the items. <code>""</code> takes it off.', 'Pinta los paneles y las casillas, nunca los objetos. <code>""</code> lo quita.'),
      ),
      sample('calm', {
        rhai: `// Bigger containers in a cold blue, half strength.
fn on_load() {
    inventory_scale(120);
    inventory_tint("#3AB3DA80");
}`,
        luau: `-- Bigger containers in a cold blue, half strength.
function on_load()
    inventory_scale(120)
    inventory_tint("#3AB3DA80")
end`,
      }),
    ],
  },
  {
    id: 'deaths', en: 'Deaths', es: 'Muertes',
    parts: [
      p('Whoever dies can leave a loose body: thrown by the blow that killed them, over the real blocks, with their skin and their armour. It is experimental, and only the player sees it: nothing is sent to the server.',
        'Quien muere puede dejar un cuerpo suelto: lanzado por el golpe que lo mató, sobre los bloques de verdad, con su skin y su armadura. Es experimental y lo ve solo el jugador: al servidor no se le envía nada.'),
      p('Say it in <code>on_tick</code>: it holds for three seconds after the last time, so the game gets its own death back when your mod stops.',
        'Dilo en <code>on_tick</code>: dura tres segundos desde la última vez, así el juego recupera su muerte cuando tu mod se para.'),
      fns(
        f('death_effect(name)', B, '<code>"ragdoll"</code>, or <code>"none"</code> for the game\'s own death. False for an effect the client does not have.', '<code>"ragdoll"</code>, o <code>"none"</code> para la muerte del juego. Falso si el cliente no tiene ese efecto.'),
        f('ragdoll_option(key, value)', B, 'One of the ragdoll\'s settings: <code>impulse</code>, how far the blow throws it (25 to 250, in percent); <code>lifetime</code>, how long it lies there (3 to 60 seconds); <code>fade</code>, whether it sinks into the ground at the end, and <code>fade_seconds</code>, how long that takes (1 to 10); <code>armor</code>, with their armour; <code>pushable</code>, whether walking into it moves it. False for any other.', 'Un ajuste del ragdoll: <code>impulse</code>, cuánto lo lanza el golpe (de 25 a 250, en porcentaje); <code>lifetime</code>, cuánto se queda (de 3 a 60 segundos); <code>fade</code>, si al final se hunde en el suelo, y <code>fade_seconds</code>, cuánto tarda (de 1 a 10); <code>armor</code>, con su armadura; <code>pushable</code>, si al chocar con él se mueve. Falso con cualquier otro.'),
        f('deaths_status()', S, 'A line for your page: how many fell and how many lie there now, or why there is no body.', 'Una línea para tu página: cuántos cayeron y cuántos hay ahora en el suelo, o por qué no hay cuerpo.'),
        f('ragdoll_try()', B, 'Drops a body in front of the player, with their own skin, to see the effect without waiting for a death. False outside a world, and when no mod asks for the ragdoll. A client from before the evening of 22 December 2026 does not have it.', 'Suelta un cuerpo delante del jugador, con su propia skin, para ver el efecto sin esperar a una muerte. Falso fuera de un mundo y si ningún mod pide el ragdoll. Un cliente de antes de la noche del 22 de diciembre de 2026 no la tiene.'),
      ),
      sample('heavy', {
        rhai: `// Bodies that fly twice as far and stay half a minute.
fn on_tick() {
    death_effect("ragdoll");
    ragdoll_option("impulse", 200);
    ragdoll_option("lifetime", 30);
}`,
        luau: `-- Bodies that fly twice as far and stay half a minute.
function on_tick()
    death_effect("ragdoll")
    ragdoll_option("impulse", 200)
    ragdoll_option("lifetime", 30)
end`,
      }),
    ],
  },
  {
    id: 'manifest', en: 'The manifest', es: 'El manifiesto',
    parts: [
      p('<code>manifest.json</code> says who the mod is. It goes beside the script. Only <code>id</code> and <code>api</code> are needed.', '<code>manifest.json</code> dice quién es el mod. Va junto al script. Solo hacen falta <code>id</code> y <code>api</code>.'),
      table([['Field', 'Campo'], ['What it is', 'Qué es']],
        ['<code>id</code>', ['Its identity: lowercase letters, digits, <code>_</code> and <code>-</code>, up to 32. Two mods cannot share one.', 'Su identidad: minúsculas, cifras, <code>_</code> y <code>-</code>, hasta 32. Dos mods no pueden tener el mismo.']],
        ['<code>api</code>', ['The API it was written for: <code>2</code>. A mod written for the first one still runs.', 'La API para la que se escribió: <code>2</code>. Un mod escrito para la primera sigue funcionando.']],
        ['<code>name</code>', ['Its name on the card, up to 40 characters.', 'Su nombre en la tarjeta, hasta 40 letras.']],
        ['<code>version</code>', ['Up to 16 characters.', 'Hasta 16 letras.']],
        ['<code>author</code>', ['Up to 40.', 'Hasta 40.']],
        ['<code>description</code>', ['One line about it, up to 160.', 'Una línea sobre él, hasta 160.']],
        ['<code>icon</code>', ['The picture it goes by, if it is not called <code>icon.png</code>; see <a href="#files">An icon</a>.', 'La imagen con la que se ve, si no se llama <code>icon.png</code>; mira <a href="#files">Un icono</a>.']],
        ['<code>smooth</code>', ['<code>true</code> calls <code>on_draw</code> sixty times a second instead of twenty.', '<code>true</code> llama a <code>on_draw</code> sesenta veces por segundo en vez de veinte.']],
        ['<code>main</code>', ['The script. One that ends in <code>.luau</code> is Luau; the rest are Rhai. If you leave it out, the client looks for <code>main.rhai</code> and then for <code>main.luau</code>.', 'El script. Si acaba en <code>.luau</code>, es Luau; los demás son Rhai. Si no lo pones, el cliente busca <code>main.rhai</code> y luego <code>main.luau</code>.']],
        ['<code>options</code>', ['Up to 16; see <a href="#options">Options</a>.', 'Hasta 16; mira <a href="#options">Opciones</a>.']],
        ['<code>hud</code>', ['Up to 8 parts; see <a href="#parts">Parts the player moves</a>.', 'Hasta 8 partes; mira <a href="#parts">Partes que el jugador mueve</a>.']]),
      { h: ['In two languages', 'En dos idiomas'] },
      p('Any text of the manifest can be one, or one for each language. In the script, <code>language()</code> says which one the player uses.', 'Cualquier texto del manifiesto puede ser uno solo, o uno por idioma. En el script, <code>language()</code> dice cuál usa el jugador.'),
      code(`{
  "id": "slow_crystals",
  "api": 2,
  "name": { "en": "Slow crystals", "es": "Cristales lentos" },
  "options": [
    {
      "id": "speed",
      "name": { "en": "Speed", "es": "Velocidad" },
      "choices": { "en": ["Slow", "Still"], "es": ["Lento", "Quieto"] }
    }
  ]
}`),
    ],
  },
  {
    id: 'share', en: 'Share it', es: 'Compartirlo',
    parts: [
      p('Select the files of your mod, not the folder, and compress them into a zip. Change <code>.zip</code> to <code>.kohsmod</code> and that single file is your mod: whoever drops it in their mods folder has it.', 'Selecciona los archivos de tu mod, no la carpeta, y comprímelos en un zip. Cambia <code>.zip</code> por <code>.kohsmod</code> y ese único archivo es tu mod: quien lo suelte en su carpeta de mods ya lo tiene.'),
      p('Inside may go the manifest, the script, its pictures and its sounds, all at the root: up to 4 MB in 256 files. To have it listed with the others, send it to <a href="https://github.com/kerlycanelita/kohs-bedrock-mod-hub" target="_blank" rel="noopener">the mod hub on GitHub</a>.', 'Dentro van el manifiesto, el script, sus imágenes y sus sonidos, todos en la raíz: hasta 4 MB en 256 archivos. Para que salga con los demás, envíalo al <a href="https://github.com/kerlycanelita/kohs-bedrock-mod-hub" target="_blank" rel="noopener">hub de mods en GitHub</a>.'),
      { h: ['A newer version', 'Una versión nueva'] },
      p('Once your mod is in the hub, the client watches over it. When there is a newer version, the card of whoever has it says <b>UPDATE</b>. Pressing it opens what changed since the version they have, and only if they accept does it change: at once, without leaving the server or the world. If yours does not start, theirs goes on as it was.',
        'Cuando tu mod está en el hub, el cliente está pendiente de él. Si hay una versión nueva, la tarjeta de quien lo tiene dice <b>ACTUALIZAR</b>. Al pulsarlo se abre lo que cambió desde la versión que tiene, y solo si acepta cambia: al momento, sin salir del servidor ni del mundo. Si el tuyo no arranca, el suyo sigue como estaba.'),
      { steps: [
        ['Raise <code>version</code> in your manifest. The client sees that <code>1.10</code> comes after <code>1.9</code>.', 'Sube <code>version</code> en tu manifiesto. El cliente sabe que <code>1.10</code> va después de <code>1.9</code>.'],
        ['Write what changed in <code>changes/your-mod/CHANGELOG.md</code>, each version under its own heading: <code>## 1.1</code>. For Spanish, <code>CHANGELOG.es.md</code>.', 'Escribe qué cambió en <code>changes/tu-mod/CHANGELOG.md</code>, cada versión bajo su título: <code>## 1.1</code>. Para el español, <code>CHANGELOG.es.md</code>.'],
        ['Run <code>py -3 tools/build-index.py</code> and <code>py -3 tools/check.py</code>, and send it.', 'Ejecuta <code>py -3 tools/build-index.py</code> y <code>py -3 tools/check.py</code>, y envíalo.'],
      ] },
      p('It is Markdown: headings, lists, <b>bold</b>, <i>italics</i>, code, quotes and pictures. A picture goes beside the text and is shown with <code>![what it is](picture.gif)</code>: PNG, JPEG or GIF, moving ones too, up to 5 MB each and 2,048 pixels on a side, 16 for each mod.',
        'Es Markdown: títulos, listas, <b>negrita</b>, <i>cursiva</i>, código, citas e imágenes. Una imagen va junto al texto y se enseña con <code>![qué es](imagen.gif)</code>: PNG, JPEG o GIF, también con movimiento, hasta 5 MB cada una y 2048 píxeles de lado, 16 por mod.'),
    ],
  },
  {
    id: 'limits', en: 'Limits', es: 'Límites',
    parts: [
      p('A mod shows things and the player plays. What is on this page is all it has: it cannot click, press keys, move, aim or write in the chat, and it reaches neither the network, nor your files, nor the game\'s memory.', 'Un mod enseña cosas y el jugador juega. Lo de esta página es todo lo que tiene: no puede hacer clic, pulsar teclas, moverse, apuntar ni escribir en el chat, y no llega ni a la red, ni a tus archivos, ni a la memoria del juego.'),
      p('Mods run apart from the game, each call with its time counted: one that goes too far is stopped, and neither the game nor the other mods notice.', 'Los mods corren aparte del juego, con el tiempo de cada llamada contado: al que se pasa se le para, y ni el juego ni los demás mods se enteran.'),
      { h: ['A mod from somebody else', 'Un mod de otra persona'] },
      p('It is kept inside the game whatever it says. Only this page\'s functions exist for it: there is no way to open a file, start a program or load other code. The one thing it writes is what it saves, in a text file with its name that the client puts in the <code>data</code> folder.',
        'Se queda dentro del juego diga lo que diga. Para él solo existen las funciones de esta página: no hay forma de abrir un archivo, arrancar un programa ni cargar otro código. Lo único que escribe es lo que guarda, en un archivo de texto con su nombre que el cliente pone en la carpeta <code>data</code>.'),
      p('Its pictures and sounds are read and checked by the client before the game sees them, and one that brings a program inside, whatever it calls it, is not loaded.',
        'Sus imágenes y sonidos los lee y los comprueba el cliente antes de que el juego los vea, y uno que trae un programa dentro, lo llame como lo llame, no se carga.'),
      { h: ['How much', 'Cuánto'] },
      table([['', ''], ['Rhai', 'Rhai'], ['Luau', 'Luau']],
        [['Each call', 'Cada llamada'], ['8 ms and 200,000 steps', '8 ms y 200 000 pasos'], '8 ms'],
        [['The top of the script', 'La parte de arriba del script'], '32 ms', '32 ms'],
        [['Memory', 'Memoria'], ['texts of 4,096 characters, lists of 4,096, maps of 1,024', 'textos de 4096 letras, listas de 4096, mapas de 1024'], '24 MB'],
        [['Calls inside calls', 'Llamadas dentro de llamadas'], '32', ['Luau\'s own limit', 'el de Luau']],
        [['Not available', 'No está'], '<code>eval</code>, <code>import</code>, <code>curry</code>, <code>sleep</code>', '<code>require</code>, <code>loadstring</code>, <code>os</code>, <code>io</code>, <code>debug</code>'],
        [['Drawing, each call', 'Dibujar, por llamada'], ['256 things on the screen, 512 on a page; eight screens\' worth in all', '256 cosas en pantalla, 512 en una página; en total, lo que ocupan ocho pantallas'], ['the same', 'lo mismo']],
        [['A text', 'Un texto'], ['160 characters', '160 letras'], ['the same', 'lo mismo']],
        [['Mods at once', 'Mods a la vez'], '32', ['the same', 'lo mismo']]),
    ],
  },
  {
    id: 'stops', en: 'When it stops', es: 'Cuando se para',
    parts: [
      p('A mod that makes a mistake is stopped, and its card in the K menu says why, with the line. Fix it and save: it starts again by itself. The client\'s log has the whole message.', 'A un mod que se equivoca se le para, y su tarjeta del menú K dice por qué, con la línea. Corrígelo y guarda: empieza de nuevo solo. El registro del cliente tiene el mensaje entero.'),
      table([['The card says', 'La tarjeta dice'], ['What it means', 'Qué significa']],
        [['it stopped: …', 'se paró: …'], ['It stopped while running; the reason follows.', 'Se paró mientras corría; el motivo va detrás.']],
        [['does not load: …', 'no carga: …'], ['Its files cannot be read; the reason follows.', 'No se pueden leer sus archivos; el motivo va detrás.']],
        [['took more than 8 ms', 'tardó más de 8 ms'], ['A call took too long.', 'Una llamada tardó demasiado.']],
        ['Too many operations', ['A call took too many steps in Rhai: look for a loop that never ends.', 'Una llamada dio demasiados pasos en Rhai: busca un bucle que no acaba.']],
        ['Function not found', ['Rhai knows no function of that name with those values. Check how many you pass and their kind.', 'Rhai no conoce una función con ese nombre y esos valores. Mira cuántos le pasas y de qué tipo.']],
        [['main.rhai is missing', 'le falta main.rhai'], ['The script named by the manifest is not there. The same is said of an icon.', 'No está el script que nombra el manifiesto. De un icono dice lo mismo.']],
        [['medal.png: it is not a PNG', 'medal.png: no es un PNG'], ['The file is another kind of picture with its name changed. Save it as PNG.', 'El archivo es otro tipo de imagen con el nombre cambiado. Guárdalo como PNG.']],
        [['it carries a program', 'trae un programa'], ['There is a program among its files. A mod does not need one: take it out.', 'Hay un programa entre sus archivos. Un mod no lo necesita: quítalo.']],
        ['manifest.json: …', ['The manifest is not valid JSON, or lacks <code>id</code> or <code>api</code>.', 'El manifiesto no es JSON válido, o le falta <code>id</code> o <code>api</code>.']],
        [['another mod already uses the id “…”', 'otro mod ya usa el id «…»'], ['Two mods share an id: only the first one loads.', 'Dos mods tienen el mismo id: solo carga el primero.']],
        [['it is not a zip', 'no es un zip'], ['The <code>.kohsmod</code> is damaged or was not made as a zip.', 'El <code>.kohsmod</code> está dañado o no se hizo como zip.']]),
    ],
  },
  {
    id: 'both', en: 'Rhai and Luau', es: 'Rhai y Luau',
    parts: [
      p('Both do the same. If you come from Roblox, take Luau. If you have never programmed, take the one you find easier to read in the samples: you can change at the top whenever you like. <a href="https://rhai.rs/book/" target="_blank" rel="noopener">The Rhai book</a> and <a href="https://luau.org/" target="_blank" rel="noopener">luau.org</a> teach the rest of each language.',
        'Los dos hacen lo mismo. Si vienes de Roblox, elige Luau. Si nunca has programado, elige el que te resulte más fácil de leer en los ejemplos: puedes cambiar arriba cuando quieras. <a href="https://rhai.rs/book/" target="_blank" rel="noopener">El libro de Rhai</a> y <a href="https://luau.org/" target="_blank" rel="noopener">luau.org</a> enseñan el resto de cada lenguaje, en inglés.'),
      table([['', ''], ['Rhai', 'Rhai'], ['Luau', 'Luau']],
        [['A comment', 'Un comentario'], '<code>// like this</code>', '<code>-- like this</code>'],
        [['A variable', 'Una variable'], '<code>let n = 3;</code>', '<code>local n = 3</code>'],
        [['A function', 'Una función'], '<code>fn half(n) { n / 2 }</code>', '<code>function half(n) return n / 2 end</code>'],
        [['A condition', 'Una condición'], '<code>if n > 2 { … } else { … }</code>', '<code>if n > 2 then … else … end</code>'],
        [['A list, and its first', 'Una lista, y su primero'], '<code>let l = [5, 6]; l[0]</code>', '<code>local l = {5, 6}; l[1]</code>'],
        [['Going through it', 'Recorrerla'], '<code>for x in l { … }</code>', '<code>for _, x in l do … end</code>'],
        [['Named fields', 'Campos con nombre'], '<code>#{ a: 1 }</code>', '<code>{ a = 1 }</code>'],
        [['A text with a value', 'Un texto con un valor'], '<code>`${n} FPS`</code>', '<code>`{n} FPS`</code>'],
        [['Nothing', 'Nada'], '<code>()</code>', '<code>nil</code>'],
        [['This, or that if there is nothing', 'Esto, o aquello si no hay nada'], '<code>load("best") ?? 0</code>', '<code>load("best") or 0</code>'],
        [['Not equal, and, not', 'Distinto, y, no'], '<code>!=</code>, <code>&&</code>, <code>!</code>', '<code>~=</code>, <code>and</code>, <code>not</code>'],
        [['Dividing whole numbers', 'Dividir números enteros'], ['<code>7 / 2</code> is 3; <code>7.0 / 2.0</code> is 3.5', '<code>7 / 2</code> da 3; <code>7.0 / 2.0</code> da 3.5'], ['<code>7 / 2</code> is 3.5', '<code>7 / 2</code> da 3.5']],
        [['Calling <code>hud</code>', 'Llamar a <code>hud</code>'], ['with a dot: <code>hud.text(…)</code>', 'con punto: <code>hud.text(…)</code>'], ['with a colon: <code>hud:text(…)</code>', 'con dos puntos: <code>hud:text(…)</code>']]),
    ],
  },
];
