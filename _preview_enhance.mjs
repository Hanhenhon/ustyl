import fs from 'fs';

const file = 'client/src/App.jsx';
let src = fs.readFileSync(file, 'utf8');
const nl = '\r\n';

// Find the iframe section in ComponentDetail
const startMarker = 'function ComponentDetail() {';
const start = src.indexOf(startMarker);
if (start === -1) throw new Error('ComponentDetail start not found');

const loginRe = /\r?\nfunction Login\(/;
const m = loginRe.exec(src.slice(start));
if (!m) throw new Error('Login function not found after ComponentDetail');
const end = start + m.index;

// Define the new iframe styling
const newIframe = `
            <div className="flex-1 overflow-hidden rounded-lg bg-[#0d1b2a] w-full h-[500px] flex items-center justify-center p-8">
              {sourceCode ? (
                <iframe
                  title="component-preview"
                  sandbox="allow-scripts"
                  className="w-full h-full border-2 border-[#70bffd]/10 bg-white rounded-xl shadow-xl max-w-full max-h-full"
                  srcDoc={`
                    <!DOCTYPE html>
                    <html>
                      <head>
                        <meta charset="utf-8" />
                        <script src="https://cdn.tailwindcss.com"></script>
                        <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
                        <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
                        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
                        <style>
                          body {
                            background: white;
                            margin: 0;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            min-height: 100vh;
                            padding: 24px;
                            font-family: system-ui, -apple-system, sans-serif;
                          }
                        </style>
                      </head>
                      <body>
                        <div id="root" class="w-full flex items-center justify-center min-h-full min-w-full"></div>
                        <script type="text/babel">
                          try {
                            const code = ${JSON.stringify(sourceCode)};
                            const cleanCode = code.replace(/export default\\s+/, '');
                            const compiled = Babel.transform('(' + cleanCode + ')', { presets: ['react'] }).code;
                            const Comp = eval(compiled);
                            ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Comp));
                          } catch (err) {
                            document.getElementById('root').innerHTML = '<div class="bg-red-50 p-4 rounded-lg text-red-500 font-mono text-sm">Render Error: ' + err.message + '</div>';
                          }
                        </script>
                      </body>
                    </html>
                  `}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm">
                  <svg className="w-8 h-8 text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></path></svg>
                  <p className="text-sm text-slate-400">Preview not available</p>
                </div>
              )}
            </div>
        `
);

const startMarker = 'function ComponentDetail() {';
const start = src.indexOf(startMarker);
if (start === -1) throw new Error('ComponentDetail start not found');

const loginRe = /\r?\nfunction Login\(/;
const m = loginRe.exec(src.slice(start));
if (!m) throw new Error('function Login not found after ComponentDetail');
const end = start + m.index;

let newFunc = fs.readFileSync('_preview_enhance.txt', 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '');
if (nl === '\r\n') newFunc = newFunc.replace(/\n/g, '\r\n');

src = src.slice(0, start) + newFunc + src.slice(end);
fs.writeFileSync(file, src);
console.log('Patched preview styling.');