// Página no encontrada (web/187): «esta página se desarmó». El 404 está suelto y se arma al pasar el cursor
// (o al tocarlo). Cubre toda la pantalla con la marca, con las salidas a la vista.
const CSS = `
@font-face{font-family:'Unmake Line';src:url(/fuentes/UnmakeLine-Regular.woff2) format('woff2');font-display:swap}
@font-face{font-family:'Instrument Serif';src:url(/fuentes/instrument-serif-latin-400-normal.woff2) format('woff2');font-display:swap}
.nf{position:fixed;inset:0;z-index:100;overflow:auto;display:grid;align-content:center;gap:28px;padding:40px clamp(20px,8vw,120px);color:#0E0C0C;
 background:radial-gradient(45% 50% at 70% 40%,#F0602A55,transparent 70%),radial-gradient(40% 45% at 25% 75%,#3D5BFF40,transparent 70%),#F4EFE9}
.nf a{color:inherit}
.nf-n{display:flex;gap:.08em;font:400 clamp(120px,26vw,340px)/.9 'Unmake Line',monospace;cursor:pointer;width:fit-content;outline:none}
.nf-n span{display:inline-block;transition:transform .9s cubic-bezier(.3,1.5,.4,1)}
.nf-n span:nth-child(1){transform:translate(-.18em,.22em) rotate(-24deg)}
.nf-n span:nth-child(2){transform:translate(.06em,-.16em) rotate(17deg)}
.nf-n span:nth-child(3){transform:translate(.24em,.16em) rotate(-9deg) scale(.86)}
.nf-n:hover span,.nf-n:focus-visible span,.nf-n:active span{transform:none}
.nf h1{margin:0;font:400 clamp(40px,6vw,80px)/1 'Instrument Serif',serif}
.nf p{margin:0;max-width:44ch;font:17px/1.6 'IBM Plex Sans',system-ui,sans-serif;color:#3A3330}
.nf .en{font:13px/1.4 'IBM Plex Mono',monospace;color:#6E6660}
.nf-b{display:flex;flex-wrap:wrap;gap:12px}
.nf-b a{display:inline-flex;align-items:center;min-height:48px;padding:0 20px;border:1px solid #0E0C0C;text-decoration:none;font:14px/1 'IBM Plex Mono',monospace}
.nf-b a:first-child{background:#0E0C0C;color:#F4EFE9}.nf-b a:hover{background:#0E0C0C;color:#F4EFE9}
@media(prefers-reduced-motion:reduce){.nf-n span{transition:none}}
`;

export default function NoEncontrado() {
  return (
    <main className="nf" lang="es">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="nf-n" tabIndex={0} aria-label="404"><span aria-hidden="true">4</span><span aria-hidden="true">0</span><span aria-hidden="true">4</span></div>
      <h1>esta página se desarmó.</h1>
      <p>No encontramos lo que buscabas. Puede que el enlace esté mal escrito o que la página ya no exista. Pasa el cursor por el 404 y se vuelve a armar.</p>
      <p className="en" lang="en">this page came apart. the link may be wrong or the page no longer exists.</p>
      <nav className="nf-b" aria-label="Salidas">
        <a href="/">volver a la portada</a>
        <a href="/#trabajo">ver el trabajo</a>
        <a href="/#contacto">hablemos</a>
      </nav>
    </main>
  );
}
