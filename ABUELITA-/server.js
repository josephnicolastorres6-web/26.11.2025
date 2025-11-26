import http from "http";
import fs from "fs";
import url from "url";
import querystring from "querystring";

const PORT = 3000;
const ARCHIVO = "datos.txt";

// Si no existe el archivo, lo crea vacío
if (!fs.existsSync(ARCHIVO)) fs.writeFileSync(ARCHIVO, "[]");

// Funciones de manejo del archivo
const leerDatos = () => JSON.parse(fs.readFileSync(ARCHIVO, "utf8"));
const guardarDatos = (data) => fs.writeFileSync(ARCHIVO, JSON.stringify(data, null, 2));

// ================= SERVIDOR =================
const server = http.createServer((req, res) => {
    const ruta = url.parse(req.url, true);

    res.setHeader("Content-Type", "text/html; charset=utf-8");

    // ------- Página principal -------
    if (ruta.pathname === "/") {
        const datos = leerDatos();
        return res.end(`
            <h1>Gestión de Datos (TXT)</h1>
            
            <form method="POST" action="/agregar">
                <p><input name="nombre" placeholder="Nombre" required></p>
                <p><input name="email" placeholder="Correo" required></p>
                <p><input name="telefono" placeholder="Teléfono" required></p>
                <p><button>Guardar</button></p>
            </form>

            <hr>
            <h2>Registros</h2>
            ${
                datos.length === 0
                ? "<p>No hay registros aún.</p>"
                : datos.map((p,i)=>`
                    <p>
                        <b>Nombre:</b> ${p.nombre}<br>
                        <b>Email:</b> ${p.email}<br>
                        <b>Teléfono:</b> ${p.telefono}<br>
                        <a href="/editar?id=${i}">Editar</a> - 
                        <a href="/eliminar?id=${i}">Eliminar</a>
                    </p>
                    <hr>
                `).join("")
            }
        `);
    }

    // ------- Agregar -------
    if (ruta.pathname === "/agregar" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            const form = querystring.parse(body);
            const data = leerDatos();
            data.push(form);
            guardarDatos(data);
            res.writeHead(302,{Location:"/"});
            res.end();
        });
        return;
    }

    // ------- Eliminar -------
    if (ruta.pathname === "/eliminar") {
        const data = leerDatos();
        data.splice(ruta.query.id,1);
        guardarDatos(data);
        res.writeHead(302,{Location:"/"});
        return res.end();
    }

    // ------- Editar vista -------
    if (ruta.pathname === "/editar") {
        const p = leerDatos()[ruta.query.id];
        return res.end(`
            <h1>Editar dato</h1>
            <form method="POST" action="/actualizar?id=${ruta.query.id}">
                <p><input name="nombre" value="${p.nombre}" required></p>
                <p><input name="email" value="${p.email}" required></p>
                <p><input name="telefono" value="${p.telefono}" required></p>
                <p><button>Actualizar</button></p>
            </form>
            <p><a href="/">Volver</a></p>
        `);
    }


    if (ruta.pathname === "/actualizar" && req.method === "POST") {
        let body = "";
        req.on("data", c=> body+=c);
        req.on("end", ()=>{
            const form = querystring.parse(body);
            const data = leerDatos();
            data[ruta.query.id] = form;
            guardarDatos(data);
            res.writeHead(302,{Location:"/"});
            res.end();
        });
        return;
    }

    res.end("<h1>404</h1>");
});

// Iniciar
server.listen(PORT,()=>console.log(`📌 http://localhost:${PORT}`));
