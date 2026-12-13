#!/usr/bin/env python3
"""La portada en inglés (web/187): arma apps/web/public/unmake-en.html desde unmake.html.

Una sola portada: después de cambiar un texto de unmake.html, corre `python3 scripts/web-en.py`.
Cada reemplazo tiene que encontrarse; si un texto cambió en español, el script avisa cuál falta traducir.
`--revisar` solo comprueba que unmake-en.html está al día (lo usa la prueba de la portada).
"""
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ES = RAIZ / "apps/web/public/unmake.html"
EN = RAIZ / "apps/web/public/unmake-en.html"

# (español, inglés). Van de lo más largo a lo más corto para que una frase no se rompa a medias.
T = [
    # cabecera, metas y datos para la IA
    ('<html lang="es">', '<html lang="en">'),
    ('<title>Unmake — agencia creativa</title>', '<title>Unmake — creative agency</title>'),
    ('content="Agencia de estrategia, diseño y tecnología. Estrategia, marca, web y contenido para negocios que quieren verse como lo que son."', 'content="Strategy, design and technology agency. Strategy, brand, web and content for businesses that want to look like what they are."'),
    ('<meta property="og:title" content="Unmake — agencia creativa">', '<meta property="og:title" content="Unmake — creative agency">'),
    ('<meta property="og:description" content="Estrategia, marca, web y contenido para negocios que quieren verse como lo que son.">', '<meta property="og:description" content="Strategy, brand, web and content for businesses that want to look like what they are.">'),
    ('<link rel="canonical" href="https://unmake.studio/">', '<link rel="canonical" href="https://unmake.studio/en"><link rel="alternate" hreflang="es" href="https://unmake.studio/"><link rel="alternate" hreflang="en" href="https://unmake.studio/en">'),
    ('<meta property="og:url" content="https://unmake.studio">', '<meta property="og:url" content="https://unmake.studio/en">'),
    ('"description": "Agencia de estrategia, diseño y tecnología. Pensamos la estrategia y creamos la marca, la web y el contenido de negocios que quieren verse como lo que son. Hacemos webs para que los encuentren las personas, Google y la IA."', '"description": "Strategy, design and technology agency. We think the strategy and create the brand, the website and the content of businesses that want to look like what they are. We build websites so people, Google and AI can find them."'),
    ('"slogan": "Pensamos la estrategia. Creamos todo lo demás."', '"slogan": "We think the strategy. We create everything else."'),
    ('"inLanguage": "es"', '"inLanguage": "en"'),
    # carga y ventana del caso
    ('<span class="lm l">unmake. estudio</span>', '<span class="lm l">unmake. studio</span>'),
    ('<span class="lm r">agencia creativa</span>', '<span class="lm r">creative agency</span>'),
    ('<span class="m" id="cnum">caso 01</span>', '<span class="m" id="cnum">case 01</span>'),
    ('cerrar ×', 'close ×'),
    ('>Caso de estudio<', '>Case study<'),
    ('Una sola cuadrícula para todas las letras', 'One grid for every letter'),
    ('Unmake Line, la tipografía propia', 'Unmake Line, our own typeface'),
    ('Cinco luces en lugar de un color fijo', 'Five lights instead of one fixed color'),
    ('Movimiento: desarmar y volver a armar', 'Motion: take apart and put back together'),
    ('siguiente proyecto →', 'next project →'),
    ("'caso '+", "'case '+"),
    # menú
    ('<i>a</i><span>desarmar<span class="l2"> la web</span></span>', '<i>a</i><span>unmake<span class="l2"> this site</span></span>'),
    ('<span><a href="#trabajo">trabajo</a>,</span><span><a href="#metodo">método</a>,</span><span><a href="#contacto">contacto</a></span><span><a href="/en" hreflang="en" lang="en">en</a></span>', '<span><a href="#trabajo">work</a>,</span><span><a href="#metodo">method</a>,</span><span><a href="#contacto">contact</a></span><span><a href="/" hreflang="es" lang="es">es</a></span>'),
    ('<i></i>hablemos</a></header>', '<i></i>let’s talk</a></header>'),
    ('aria-label="unmake., inicio"', 'aria-label="unmake., home"'),
    ('aria-label="Principal"', 'aria-label="Main"'),
    # portada
    ('est. 2026 — ecuador', 'est. 2026 — ecuador'),
    ('<span class="m">agencia creativa.<br>baja para desarmar</span>', '<span class="m">creative agency.<br>scroll to take it apart</span>'),
    ('aria-label="unmake.: al bajar, las letras de línea se desarman y la a se queda"', 'aria-label="unmake.: as you scroll, the line letters come apart and the a stays"'),
    ('<span class="hw">Agencia</span> <span class="hw">de</span> <span class="hw">estrategia,</span> <span class="hw">diseño</span> <span class="hw">y</span> <span class="hw"><em>tecnología</em>', '<span class="hw">Strategy,</span> <span class="hw">design</span> <span class="hw">and</span> <span class="hw"><em>technology</em></span> <span class="hw">agency'),
    ('aria-label="diseño, tecnología, comunicación"', 'aria-label="design, technology, communication"'),
    # qué hacemos
    ('<span class="m">qué hacemos</span>', '<span class="m">what we do</span>'),
    ('<p>Pensamos la <button', '<p>We think the <button'),
    ('>estrategia</button> y creamos la <button', '>strategy</button> and create the <button'),
    ('>marca</button>, la <button', '>brand</button>, the <button'),
    ('>web</button> y el <button', '>website</button> and the <button'),
    ('>contenido</button> de negocios que quieren verse como lo que son.</p>', '>content</button> of businesses that want to look like what they are.</p>'),
    ('primero entendemos qué vendes. después lo armamos todo con las mismas manos.', 'first we understand what you sell. then we build it all with the same hands.'),
    ("'identidad, logo, tipografía propia y dirección de arte.'", "'identity, logo, custom typeface and art direction.'"),
    ("'webs y tiendas hechas para que te encuentren las personas, Google y la IA.'", "'websites and stores built so people, Google and AI can find you.'"),
    ("'el sistema y las piezas: guía, calendario, fotos y video listos para publicar.'", "'the system and the pieces: guide, calendar, photos and video ready to publish.'"),
    ("'qué decir, a quién y dónde: posicionamiento, mensajes y plan de contenido.'", "'what to say, to whom and where: positioning, messages and content plan.'"),
    # trabajo
    ('<h2 class="ln" data-text="trabajo" data-xh="17"></h2>', '<h2 class="ln" data-text="work" data-xh="17"></h2>'),
    ('06 proyectos · toca uno para abrirlo', '06 projects · tap one to open it'),
    ('aria-label="Chula: web · galería"', 'aria-label="Chula: web · gallery"'),
    ('>web · galería<', '>web · gallery<'),
    ('aria-label="Infinito: marca · visuales"', 'aria-label="Infinito: brand · visuals"'),
    ('>marca · visuales<', '>brand · visuals<'),
    ('aria-label="Unmake: identidad · web"', 'aria-label="Unmake: identity · web"'),
    ('aria-label="Jaywrkr: marca personal · contenido"', 'aria-label="Jaywrkr: personal brand · content"'),
    ('aria-label="Coresolutions: web · herramientas"', 'aria-label="Coresolutions: web · tools"'),
    ('aria-label="Whitedot: videojuego · mundo"', 'aria-label="Whitedot: video game · world"'),
    ('>identidad · web<', '>identity · web<'),
    ('>marca personal · contenido<', '>personal brand · content<'),
    ('>web · herramientas<', '>web · tools<'),
    ('>videojuego · mundo<', '>video game · world<'),
    ('href="/casos/', 'href="/en/casos/'),
    ("serv:['Identidad','Tipografía propia','Movimiento','Web'],sec:'Agencia creativa<br>Ecuador'", "serv:['Identity','Custom typeface','Motion','Web'],sec:'Creative agency<br>Ecuador'"),
    ("t:'Nuestra propia marca fue el primer encargo. Dibujamos una tipografía de línea, Unmake Line, sobre una sola cuadrícula. Dejamos una «a» cursiva como la parte humana y un sistema de luz en cinco colores en lugar de un color fijo.'", "t:'Our own brand was the first job. We drew a line typeface, Unmake Line, on a single grid. We kept an italic “a” as the human part and a light system in five colors instead of one fixed color.'"),
    ("serv:['Marca personal','Web','Contenido','Apps'],sec:'Creador<br>Ecuador'", "serv:['Personal brand','Web','Content','Apps'],sec:'Creator<br>Ecuador'"),
    ("t:'Una marca personal de diseño y tecnología: una web que se escribe sola, un sistema de contenido para redes y pequeñas apps con la misma voz. Mínima, con mucho aire y una sola tipografía.'", "t:'A personal brand about design and technology: a website that writes itself, a content system for social media and small apps with the same voice. Minimal, with plenty of air and a single typeface.'"),
    ("serv:['Web','Herramientas internas','Contenido'],sec:'Tecnología e infraestructura<br>Ecuador'", "serv:['Web','Internal tools','Content'],sec:'Technology and infrastructure<br>Ecuador'"),
    ("t:'Una empresa de infraestructura y ciberseguridad que necesitaba explicar algo complejo en una pantalla. Hicimos su web y las herramientas con las que el equipo trabaja cada día.'", "t:'An infrastructure and cybersecurity company that needed to explain something complex on one screen. We made its website and the tools the team uses every day.'"),
    ("serv:['Videojuego','Identidad','Mundo'],sec:'Juego propio<br>En desarrollo'", "serv:['Video game','Identity','World'],sec:'Own game<br>In development'"),
    ("t:'Un píxel blanco en un mundo negro que va creciendo. Un juego sobre empezar de cero, con reglas simples y un solo color. Está en desarrollo.'", "t:'A white pixel in a black world that keeps growing. A game about starting from zero, with simple rules and a single color. In development.'"),
    ("serv:['Identidad','Sistema de diseño','Web','App'],sec:'Visuales en vivo<br>Ecuador'", "serv:['Identity','Design system','Web','App'],sec:'Live visuals<br>Ecuador'"),
    ("t:'Un VJ que dibuja sus visuales en vivo con un motor propio. Le hicimos la marca, un infinito de píxeles con el centro en tomate, el sistema de diseño de todas sus pantallas de show y una web donde los visuales escuchan la música de quien la visita.'", "t:'A VJ who draws his visuals live with his own engine. We made the brand, an infinity sign in pixels with a tomato center, the design system for all his show screens and a website where the visuals listen to the visitor’s music.'"),
    ('alt="El tablero de show de Infinito"', 'alt="Infinito’s show dashboard"'),
    ('alt="La web de Jaywrkr"', 'alt="Jaywrkr’s website"'),
    ('alt="La web de Coresolutions"', 'alt="Coresolutions’ website"'),
    ("serv:['Web','Galería','Movimiento'],sec:'Streetwear<br>Ecuador'", "serv:['Web','Gallery','Motion'],sec:'Streetwear<br>Ecuador'"),
    ("t:'Chula es streetwear hecho en Ecuador. Le hicimos una web de galería, no de tienda: sus tres sesiones de fotos tal cual, el logo rojo enorme encima y sus dibujos moviéndose detrás al bajar.'", "t:'Chula is streetwear made in Ecuador. We made it a gallery website, not a store: its three photo shoots as they are, the huge red logo on top and its drawings moving behind as you scroll.'"),
    ('alt="La web de Chula"', 'alt="Chula’s website"'),
    ('>ver la web ↗</a>', '>see the website ↗</a>'),
    # cómo trabajamos
    ('data-text="cómo trabajamos"', 'data-text="how we work"'),
    ('<span class="m">de suelto a armado</span>', '<span class="m">from loose to built</span>'),
    ('paso 1 de 4', 'step 1 of 4'), ('paso 2 de 4', 'step 2 of 4'), ('paso 3 de 4', 'step 3 of 4'), ('paso 4 de 4', 'step 4 of 4'),
    ('<h3>Desarmar</h3>', '<h3>Unmake</h3>'), ('<h3>Elegir</h3>', '<h3>Choose</h3>'), ('<h3><em>Armar</em></h3>', '<h3><em>Build</em></h3>'), ('<h3>Cuidar</h3>', '<h3>Care</h3>'),
    ('Conversamos y separamos lo que te hace distinto de lo que solo es costumbre.', 'We talk and separate what makes you different from what is just habit.'),
    ('recibes: la frase de por qué te eligen', 'you get: the sentence of why people choose you'),
    ('Tres direcciones distintas. Elegimos una con razones, no con gustos.', 'Three different directions. We pick one for reasons, not taste.'),
    ('recibes: una dirección clara', 'you get: a clear direction'),
    ('Marca, web, fotos y contenido salen de las mismas manos.', 'Brand, website, photos and content come from the same hands.'),
    ('recibes: todo funcionando', 'you get: everything working'),
    ('Entregamos y nos quedamos: cada mes miramos los números y ajustamos la estrategia.', 'We deliver and we stay: every month we look at the numbers and adjust the strategy.'),
    ('recibes: un informe y el plan del mes siguiente', 'you get: a report and next month’s plan'),
    ('<span>desarmar</span></button><button', '<span>unmake</span></button><button'),
    ('<span>elegir</span>', '<span>choose</span>'), ('<span>armar</span>', '<span>build</span>'), ('<span>cuidar</span>', '<span>care</span>'),
    ('aria-label="Pasos"', 'aria-label="Steps"'),
    ('aria-label="Cómo trabajamos: desarmar, elegir, armar y cuidar"', 'aria-label="How we work: unmake, choose, build and care"'),
    ("['qué vendes','#F0602A'", "['what you sell','#F0602A'"), ("['a quién','#3D5BFF'", "['to whom','#3D5BFF'"),
    ("['por qué te eligen','#FF3D8B'", "['why they choose you','#FF3D8B'"), ("['lo que sobra','#1FCF8F'", "['what’s left over','#1FCF8F'"),
    ("'dirección '+l", "'direction '+l"), ("mchip(c,'elegida',", "mchip(c,'chosen',"),
    ("[['web',bx", "[['website',bx"), ("['post',sx", "['post',sx"), ("['perfil',sx", "['profile',sx"),
    ("M='efmamjjasond'", "M='jfmamjjasond'"),
    ("mchip(c,'ajuste',", "mchip(c,'adjust',"),
    ("drawText(c,'en línea',x1-w*.03-textWidth('en línea',xh)", "drawText(c,'online',x1-w*.03-textWidth('online',xh)"),
    # ¿te encuentra la IA?
    ('data-text="¿te encuentra la ia?"', 'data-text="can ai find you?"'),
    ('Cada vez más gente le pregunta a la inteligencia artificial qué elegir. Hacemos webs para que te encuentren las personas, Google y la IA.', 'More and more people ask artificial intelligence what to choose. We build websites so people, Google and AI can find you.'),
    ('información clara, rápida y ordenada: lo que la IA lee para recomendarte', 'clear, fast, well-ordered information: what AI reads to recommend you'),
    ('<span id="iaQ">mejor dentista cerca de mí</span>', '<span id="iaQ">best dentist near me</span>'),
    ('<li class="tu">tu negocio.</li>', '<li class="tu">your business.</li>'),
    ("const Q=[['mejor dentista cerca de mí','#3D5BFF'],['dónde comer hamburguesas hoy','#F0602A'],['abogado de confianza en mi ciudad','#FFB21A'],['peluquería abierta ahora','#FF3D8B'],['psicóloga para mi hijo','#1FCF8F']];", "const Q=[['best dentist near me','#3D5BFF'],['where to get burgers tonight','#F0602A'],['trusted lawyer in my city','#FFB21A'],['hair salon open now','#FF3D8B'],['psychologist for my son','#1FCF8F']];"),
    # contacto
    ('data-text="hablemos."', 'data-text="let’s talk."'),
    ('<legend class="m">qué necesitas</legend>', '<legend class="m">what you need</legend>'),
    ('aria-pressed="false">una web</button>', 'aria-pressed="false">a website</button>'),
    ('aria-pressed="false">una marca</button>', 'aria-pressed="false">a brand</button>'),
    ('aria-pressed="false">un lanzamiento</button>', 'aria-pressed="false">a launch</button>'),
    ('aria-pressed="false">todo, desde cero</button>', 'aria-pressed="false">everything, from scratch</button>'),
    ('<span class="m">tu nombre</span>', '<span class="m">your name</span>'),
    ('<span class="m">tu correo</span>', '<span class="m">your email</span>'),
    ('<span class="m">tu proyecto</span>', '<span class="m">your project</span>'),
    ('placeholder="cómo te llamas"', 'placeholder="what’s your name"'),
    ('placeholder="donde te respondemos"', 'placeholder="where we can reply"'),
    ('placeholder="qué haces y qué necesitas, en una o dos frases"', 'placeholder="what you do and what you need, in a sentence or two"'),
    ('<span>enviar pedido</span>', '<span>send request</span>'),
    ("textContent='enviar pedido'", "textContent='send request'"),
    ("'enviando…'", "'sending…'"),
    ("say('Elige qué necesitas.')", "say('Pick what you need.')"),
    ("say('Escribe tu nombre.')", "say('Write your name.')"),
    ("say('Revisa tu correo: parece incompleto.')", "say('Check your email: it looks incomplete.')"),
    ("say('Cuéntanos un poco más (al menos una frase).')", "say('Tell us a bit more (at least one sentence).')"),
    ("say('No pudimos enviar ahora. Escríbenos a hola@unmake.studio.')", "say('We couldn’t send it right now. Write to us at hola@unmake.studio.')"),
    ("const d=new FormData(fm);d.set('tipo',tipo);", "const d=new FormData(fm);d.set('tipo',tipo);d.set('idioma','en');"),
    ('<span class="m">correo</span><p>', '<span class="m">email</span><p>'),
    ('<span class="m">dónde</span><p>desde Ecuador, para cualquier lugar</p>', '<span class="m">where</span><p>from Ecuador, for anywhere</p>'),
    ('<span class="m">respuesta</span><p>en menos de 24 horas</p>', '<span class="m">reply</span><p>in less than 24 hours</p>'),
    ('al enviar aceptas la <a href="/privacidad">política de privacidad</a>', 'by sending you accept the <a href="/en/privacy">privacy policy</a>'),
    # pie
    ('estrategia, marca, web y contenido<br>escríbenos:', 'strategy, brand, web and content<br>write to us:'),
    ('<br>desde ecuador, para cualquier lugar</p>', '<br>from ecuador, for anywhere</p>'),
    ('para negocios que quieren verse como lo que son<br>y saber qué decir, a quién y dónde<br>©2026 unmake. agencia creativa', 'for businesses that want to look like what they are<br>and know what to say, to whom and where<br>©2026 unmake. creative agency'),
    ('(desarmar la web)', '(unmake this site)'),
    ('(↑ arriba)', '(↑ top)'),
    ('<span class="ln" data-text="trabajo" data-xh="17"></span><sup class="m">lo que hicimos</sup>', '<span class="ln" data-text="work" data-xh="17"></span><sup class="m">what we made</sup>'),
    ('<span class="ln" data-text="método" data-xh="17"></span><sup class="m">cómo lo hacemos</sup>', '<span class="ln" data-text="method" data-xh="17"></span><sup class="m">how we do it</sup>'),
    ('<span class="ln" data-text="hablemos" data-xh="17"></span><sup class="m">escríbenos</sup>', '<span class="ln" data-text="let’s talk" data-xh="17"></span><sup class="m">write to us</sup>'),
    ('aria-label="Pie"', 'aria-label="Footer"'),
    ('aria-label="El logo unmake. hecho de partículas; al pasar el cursor se desarma"', 'aria-label="The unmake. logo made of particles; it comes apart under the cursor"'),
    ('<a href="/privacidad">privacidad</a> · <a href="/en" hreflang="en" lang="en">english</a>', '<a href="/en/privacy">privacy</a> · <a href="/" hreflang="es" lang="es">español</a>'),
    # carga: las etiquetas
    ("const CH=[['desarmar','#F0602A'],['marca','#FFB21A'],['web','#3D5BFF'],['contenido','#FF3D8B'],['tipografía propia','#1FCF8F'],['la «a»','#F4EFE9'],['fotografía','#F0602A'],['en línea','#1FCF8F'],['2026','#F4EFE9'],['diseño','#FF3D8B'],['tecnología','#3D5BFF'],['comunicación','#FFB21A']];",
     "const CH=[['unmake','#F0602A'],['brand','#FFB21A'],['web','#3D5BFF'],['content','#FF3D8B'],['own typeface','#1FCF8F'],['the «a»','#F4EFE9'],['photography','#F0602A'],['online','#1FCF8F'],['2026','#F4EFE9'],['design','#FF3D8B'],['technology','#3D5BFF'],['strategy','#FFB21A']];"),
    # el historial de los casos vuelve a /en
    ("history.replaceState(null,'','/#trabajo')", "history.replaceState(null,'','/en#trabajo')"),
]


def armar() -> str:
    s = ES.read_text()
    faltan = [es for es, _ in T if es not in s]
    if faltan:
        print("Estos textos ya no están en unmake.html; actualiza scripts/web-en.py:", *faltan, sep="\n  - ")
        sys.exit(1)
    for es, en in T:
        s = s.replace(es, en)
    return s


if __name__ == "__main__":
    nuevo = armar()
    if "--revisar" in sys.argv:
        al_dia = EN.exists() and EN.read_text() == nuevo
        print("unmake-en.html al día" if al_dia else "unmake-en.html está desactualizado: corre python3 scripts/web-en.py")
        sys.exit(0 if al_dia else 1)
    EN.write_text(nuevo)
    print(f"Listo: {EN.relative_to(RAIZ)}")
