import http from "http";
import fs from "fs";
import url from "url";
import querystring from "querystring";

const PORT = 3000;
const ARCHIVO = "datos.txt";

// Si no existe archivo lo crea con estructura base
if (!fs.existsSync(ARCHIVO)) fs.writeFileSync(ARCHIVO, JSON.stringify({
    lista: [],
    tuplas: [],
    diccionarios: []
}, null, 2));

const leer = () => JSON.parse(fs.readFileSync(ARCHIVO, "utf8"));
const guardar = db => fs.writeFileSync(ARCHIVO, JSON.stringify(db, null, 2));

// ================= SERVIDOR =================
http.createServer((req,res)=>{
    const ruta = url.parse(req.url, true);
    res.setHeader("Content-Type","text/html; charset=utf-8");
    const db = leer();

    // ---------- HOME ----------
    if(ruta.pathname === "/"){
        return res.end(`
        <h1>Gestión TXT (Simple)</h1>

        <h3>➕ Lista (Array)</h3>
        <form method="POST" action="/addLista">
            <input name="item" placeholder="Agregar item" required>
            <button>Guardar</button>
        </form>
        ${JSON.stringify(db.lista)}

        <hr>

        <h3>➕ Tupla (A,B)</h3>
        <form method="POST" action="/addTupla">
            <input name="a" placeholder="Valor A" required>
            <input name="b" placeholder="Valor B" required>
            <button>Guardar</button>
        </form>
        ${JSON.stringify(db.tuplas)}

        <hr>

        <h3>➕ Diccionario (clave:valor)</h3>
        <form method="POST" action="/addDict">
            <input name="clave" placeholder="Clave" required>
            <input name="valor" placeholder="Valor" required>
            <button>Guardar</button>
        </form>
        ${JSON.stringify(db.diccionarios)}

        <hr>
        <b>Archivo TXT actualizado automáticamente</b>
        `);
    }

    // ------- LISTA -------
    if(ruta.pathname==="/addLista" && req.method==="POST"){
        let body=""; req.on("data",c=>body+=c);
        req.on("end",()=>{
            const f = querystring.parse(body);
            db.lista.push(f.item);
            guardar(db);
            res.writeHead(302,{Location:"/"}); res.end();
        }); return;
    }

    // ------- TUPLAS -------
    if(ruta.pathname==="/addTupla" && req.method==="POST"){
        let body=""; req.on("data",c=>body+=c);
        req.on("end",()=>{
            const f = querystring.parse(body);
            db.tuplas.push([f.a,f.b]); // ← Tupla simple
            guardar(db);
            res.writeHead(302,{Location:"/"}); res.end();
        }); return;
    }

    // ------- DICCIONARIOS -------
    if(ruta.pathname==="/addDict" && req.method==="POST"){
        let body=""; req.on("data",c=>body+=c);
        req.on("end",()=>{
            const f = querystring.parse(body);
            db.diccionarios.push({[f.clave]:f.valor});
            guardar(db);
            res.writeHead(302,{Location:"/"}); res.end();
        }); return;
    }

    res.end("404");
}).listen(PORT,()=>console.log("🟢 http://localhost:"+PORT));
