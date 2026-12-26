/**
 * The page is written in English, and English is what everyone gets (the owner, 2026-12-21); here are the same words in Spanish,
 * for whoever asks for them with the button. The page remembers what they chose.
 */
const ES = {
  title: 'KoHs Bedrock · Un cliente para Minecraft Bedrock',
  'title.api': 'API de mods · KoHs Bedrock',
  skip: 'Saltar al contenido', menu: 'Menú', install: 'Instalar', modules: 'Módulos', mods: 'Mods', api: 'API', donate: 'Donar', lang: 'English', get: 'Descargar',
  'title.lost': 'No está aquí · KoHs Bedrock', lost: 'No está aquí', 'lost.say': 'Esa página o ese archivo ya no está en esta dirección. ¿Buscabas la descarga? Es esta.', front: 'La portada',
  crystal: 'Un cristal del End que gira sobre un bloque de piedra base. Púlsalo y explota.',
  lead: 'Un cliente para Minecraft Bedrock en Windows. Un juego más estable, clics que caen donde miras, un HUD a tu gusto y mods que cualquiera puede escribir.',
  download: 'Descargar para Windows', how: 'Cómo se instala',
  paint: 'Pinta el cristal', 'paint.say': 'Esa línea es un mod entero: con ella, los cristales de tu juego se ven como este.',
  'fact.days': '<b>5 días</b> gratis en cada PC', and: 'y', 'fact.phase': 'En pruebas: puede fallar',

  'install.lead': 'Un archivo y un botón. Lo demás lo trae el launcher, siempre desde Microsoft.',
  s1: 'Ábrelo', 's1.a': 'Descomprime la descarga y abre <b>KoHs Bedrock</b>. Deja sus dos archivos juntos en la misma carpeta.',
  's1.b': 'Windows aún no conoce el programa y lo parará una vez. No es que haya encontrado un virus. Pulsa <b>Más información</b> y luego <b>Ejecutar de todas formas</b>.',
  's1.c': '¿No sale ese botón? <a href="#stopped">Es por esto</a>.',
  s2: 'Prepáralo todo', 's2.a': 'Pulsa <b>Prepararlo todo</b>. Mira tu PC, pone lo que falte e instala Minecraft 1.26.60, unos 2 GB. Tus mundos no se tocan.',
  's2.b': 'Necesitas Minecraft en tu cuenta de Microsoft: comprado, con Game Pass o con su prueba gratuita. Si Windows te lo pide, se abre la Store; entra ahí y el launcher sigue solo.',
  's2.c': 'Esta primera vez el launcher lleva todavía su aspecto antiguo. Te pregunta lo mismo; al acabar, se actualiza solo y se abre como lo ves aquí.',
  s3: 'Juega', 's3.a': 'Pulsa <b>JUGAR</b>. El juego se abre con el cliente dentro, y otra ventana, <b>KoHs Logs</b>, enseña cada paso según ocurre.',
  's3.b': 'Ese Minecraft es una copia aparte: la Store no puede actualizarla, y se queda en la versión que el cliente conoce.',
  s4: 'Pulsa K', 's4.a': 'El menú cae sobre el juego. Ahí se enciende y se apaga cada módulo, mientras juegas. Deja el puntero sobre una opción y, si el cambio se ve, Zyme te enseña el antes y el después. ¿No encuentras algo? Escríbelo y sale.',
  's4.b': 'El menú necesita DirectX 12. En un PC sin él, el juego va igual y un aviso te dice por qué el menú no puede abrirse.',
  'smart.title': 'Windows protegió su PC', 'smart.text': 'SmartScreen de Microsoft Defender impidió el inicio de una aplicación desconocida.', 'smart.more': 'Más información', 'smart.run': 'Ejecutar de todas formas', 'smart.no': 'No ejecutar',
  tour: 'El launcher', 'tour.zyme': 'Zyme vive en él. Acaríciala, lánzala o ponle otro gorro en <b>Ajustes</b>.',
  'tour.rooms': 'Lo que hay junto a cada página está hecho con los bloques de tu propio Minecraft: una lámpara por módulo, un estante con tus mods, un tanque de lava para tu procesador y otro de agua para tu memoria.',
  'tour.see': 'Un paseo por el launcher: Zyme sale volando, se abre un mod, una lámpara se apaga y se enciende, ella se pone una corona y el juego arranca',
  spanish: 'Habla español e inglés. El launcher te lo pregunta la primera vez, y el menú K, sus avisos y los mods le siguen.',

  'modules.lead': 'Catorce, cada uno con sus partes y sus opciones. Viene puesto para ir rápido: por eso el agua está quieta y hay menos humo. Cada cosa tiene su interruptor en el menú K. Lo que aún se está probando lo dice. Donde hay algo que ver, pulsa <b>Antes y después</b>.',
  list: 'Tus servidores',
  'list.say': 'Cuelgan junto a los módulos en el menú K, cada uno con sus jugadores, su ping, el tiempo que has jugado ahí y las grabaciones que tienes de él. Puedes ir de uno a otro sin pasar por el menú del juego.',
  'list.port': '<b>Cazar puerto</b> es para los servidores que parecen solo de Java: busca la dirección y el puerto por los que entra Bedrock. Si no hay forma de entrar, te dice por qué.',
  'list.quick': '¿Prefieres tener ahí tus opciones? El botón junto a la lista las pone en el sitio de los servidores, y la flecha lo esconde todo.',
  packs: 'Packs de texturas',
  'packs.say': 'El menú K tiene una pestaña para ellos. Suelta un pack de Bedrock (<b>.mcpack</b>) o de Java (<b>.zip</b>) en su carpeta, elígelo y pulsa <b>Usar</b>. Las texturas cambian en unos segundos y sigues en tu servidor.',
  'packs.java': 'Un pack de Java se convierte en tu PC a uno de Bedrock, y alguna de sus texturas puede salir mal. Esta parte aún se está probando: la pestaña te lo dice antes de usar uno. Si un servidor no deja usar packs propios, el tuyo se ve al salir de él.',
  fair: 'Juegas tú', 'fair.1': 'Nada apunta, pulsa, se mueve ni cambia de objeto por ti.', 'fair.2': 'Un clic tuyo es un clic.',
  'fair.3': 'Un cristal desaparece cuando el servidor lo dice, no antes.', 'fair.4': 'Lo que escribes en el chat no se guarda nunca.',
  'fair.rules': 'Cada servidor tiene sus reglas, y algunos no permiten ningún cliente. Pregunta antes de usarlo donde te importe tu cuenta.',

  'mods.lead': 'Un archivo pequeño cada uno. Cambian lo que ves y oyes, nunca lo que haces.',
  'mods.all': 'Todos los mods',
  'mods.add': 'Añade uno', 'mods.how': 'En el launcher, abre <b>Mods</b> y pulsa <b>Carpeta de mods</b>. Suelta el archivo en esa carpeta: aparece al momento en el menú K, en MODS, con su interruptor y sus opciones.',
  'mods.new': 'Cuando un mod tuyo tiene una versión nueva, su tarjeta dice <b>ACTUALIZAR</b>. Púlsalo y ves qué cambió. Si aceptas, el mod cambia en ese momento: no sales del servidor ni del mundo.',
  'mods.read': 'Toca uno en el launcher y lees qué hace, qué trae de nuevo, quién lo hace y su cuenta de GitHub.',
  own: 'Escribe el tuyo', 'own.say': 'Un archivo de texto y un manifiesto. Dos lenguajes con las mismas funciones: Rhai, o el Luau que quizá conozcas de Roblox.', 'own.api': 'La API completa',

  'own.live': 'Lo que dibuja, con los FPS de esta página.',

  'api.title': 'API de mods', 'api.lead': 'Todo lo que un mod puede llamar, en dos lenguajes que hacen lo mismo. Elige el tuyo y la página entera lo sigue.',
  'api.tongue': 'Lenguaje del código', 'api.find': 'Busca una función', 'api.contents': 'Contenido', hub: 'Todos los mods',

  'donate.say': 'KoHs Bedrock lo hace una sola persona, Zyme. Si te sirve, puedes invitarle a un café.',
  'donate.beta': 'Esta web y la de los mods son una beta: funcionan en un alojamiento gratuito. Lo que donen los jugadores pagará una infraestructura mucho mejor.',
  ask: 'Preguntas',
  q1: '¿Qué pasa después de los cinco días?', 'q1.a': 'El cliente se bloquea en ese PC. Para seguir, escribe en el Discord con el código que te enseña el launcher.',
  q2: '¿Se actualiza solo?', 'q2.a': 'El launcher y el cliente, sí. Cuando hay una versión nueva, <b>JUGAR</b> la pone primero, te enseña qué ha cambiado y después abre el juego. Si tu conexión es lenta puedes jugar sin esperar, y sigue la próxima vez. Minecraft no se actualiza: se queda en la 1.26.60 hasta que haya cliente para una más nueva.',
  q3: '¿Qué envía?', 'q3.a': 'Al abrir el launcher, pregunta a nuestro servidor si este PC puede jugar y si hay una versión nueva, y esto último lo pregunta otra vez cuando pulsas JUGAR. Envía tres marcas hechas con las piezas de tu PC, que no se pueden convertir de vuelta en ellas, un número de este arranque de Windows y cuánto lleva encendido. El servidor guarda eso, los días de tu prueba y un código de tu red, no su dirección. Sin nombre ni cuenta. Tus ajustes, registros, grabaciones y el tiempo que juegas en cada servidor se quedan en tu PC.',
  'q3.d': 'La primera vez, el launcher te pregunta si puede mandar a Zyme un informe al acabar cada partida, para arreglar lo que te falle. Lleva el nombre de tu cuenta de Minecraft, los FPS y los tirones, las piezas de tu PC, los módulos y mods que usas y los errores; si algo falla dentro del juego, también el punto del programa donde pasó. No lleva tu chat, tus comandos, los servidores donde juegas, tu IP ni tus archivos. Va cifrado y solo lo abre el PC de Zyme: nuestro servidor no puede leerlo, y lo borra al entregarlo o a los 30 días. Puedes leer cada uno en el launcher, y apagarlos ahí cuando quieras. Si dices que no, todo funciona igual.',
  'q3.b': 'Con <b>Discord Rich Presence</b> encendido, tu perfil de Discord enseña en qué servidor juegas, y el cliente busca el icono de ese servidor en mcsrvstat.us. Se apaga en el menú K, en Utilidades.',
  'q3.c': 'Para decirte qué hace cada mod y si los tuyos tienen versiones nuevas, el launcher y el cliente leen la lista pública del hub de mods en GitHub, con sus imágenes. Un mod solo se trae cuando pulsas <b>ACTUALIZAR</b>, y con él no va nada tuyo.',
  q7: 'Windows lo para. ¿Es un virus?',
  'q7.a': 'La ventana azul no dice que lo sea. Dice que Windows no conoce este archivo, porque lo ha descargado poca gente. Pulsa <b>Más información</b> y luego <b>Ejecutar de todas formas</b>. Sale una vez, y no vuelve cuando el launcher se actualiza. Cuando lo haya descargado mucha más gente, Windows dejará de preguntar: por eso el archivo de esta página es el mismo de una versión a otra, y el launcher trae la última cuando lo abres.',
  'q7.b': 'Si no sale <b>Ejecutar de todas formas</b>, es otra protección, el <b>Control inteligente de aplicaciones</b>, que algunos PC con Windows 11 tienen encendido. Solo deja pasar lo que Microsoft conoce, o lo que va firmado con un certificado que se paga cada año. KoHs Bedrock aún no tiene uno, así que de momento no puede abrirse en ese PC. No te pedimos que la apagues: también te protege de otros programas.',
  q6: '¿Cómo sé que es el auténtico?', 'q6.a': 'Se reparte en esta página y en nuestro Discord, en ningún otro sitio. El acceso después de la prueba solo lo da Zyme, en ese mismo Discord. Nadie de KoHs te pedirá tu contraseña: en Microsoft entras en las ventanas del propio Windows.',
  'q6.b': 'Este es el SHA-256 del archivo de esta página. En PowerShell, <code>Get-FileHash KoHs-Bedrock.zip</code> te dice el del tuyo: si cambia una sola letra, bórralo.',
  q4: '¿Cómo lo quito?', 'q4.a': 'Borra su carpeta. Tu copia de Minecraft, los ajustes y las grabaciones están en <code>%LOCALAPPDATA%\\KoHs Bedrock</code>: borra también esa si no quieres dejar nada. Tus mundos no están ahí.',
  q5: '¿Qué necesita mi PC?', 'q5.a': 'Windows 11 de 64 bits (en Windows 10 debería ir, pero nadie lo ha probado aún), una gráfica con DirectX 12 para el menú y 7 GB libres mientras se instala. Si un módulo necesita algo que tu PC no tiene, como una tarjeta NVIDIA, lo dice en el menú.',
  java: 'Mods para Java', legal: 'No es un producto oficial de Minecraft. No está aprobado por Mojang ni Microsoft, ni asociado a ellos. El cristal, el bloque y las imágenes de los objetos son de Mojang.',
};

const keep = (() => {
  try {
    return localStorage;
  } catch {
    return null;
  }
})();

export let lang = keep?.getItem('lang') === 'es' ? 'es' : 'en';

const english = new Map();
const told = new Set();

/** Runs now and every time the language changes. */
export const say = (f) => (told.add(f), f());
/** One of the two, for what is made here and not written in the page. */
export const pick = (words) => words[lang] ?? words.en;

/** Puts the page's words in the language chosen; the English ones are kept from the page itself the first time. */
export function dress() {
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) {
    if (!english.has(e)) english.set(e, e.innerHTML);
    const words = lang === 'es' ? (ES[e.dataset.t] ?? english.get(e)) : english.get(e);
    if (e.innerHTML !== words) e.innerHTML = words;
    if (e.matches('p') && !e.closest('.copied')) e.hidden = !words;
  }
  // The launcher's and the menu's pictures, in the language they would speak; of a film, its first one too.
  for (const e of document.querySelectorAll('[data-by-tongue]')) {
    const film = e.tagName === 'VIDEO';
    const src = `${e.dataset.byTongue}-${lang}`;
    if (e.getAttribute('src') === `${src}.${film ? 'mp4' : 'webp'}`) continue;
    if (film) e.poster = `${src}.webp`;
    e.src = `${src}.${film ? 'mp4' : 'webp'}`;
  }
  for (const e of document.querySelectorAll('[data-t-label]')) {
    e.dataset.en ??= e.getAttribute('aria-label') ?? '';
    e.setAttribute('aria-label', lang === 'es' ? (ES[e.dataset.tLabel] ?? e.dataset.en) : e.dataset.en);
  }
  dress.title ??= document.title;
  document.title = lang === 'es' ? ES[document.documentElement.dataset.title ?? 'title'] : dress.title;
  told.forEach((f) => f());
}

export function swap() {
  lang = lang === 'es' ? 'en' : 'es';
  keep?.setItem('lang', lang);
  dress();
}
