const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'catalogo.json');

app.use(express.json());

// Helper: Leer catálogo
async function leerCatalogo() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(DATA_PATH, '[]');
      return [];
    }
    throw error;
  }
}

// Helper: Escribir catálogo
async function escribirCatalogo(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// 1. Dashboard principal (M8 · AE2)
app.get('/', (_req, res) => {
  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Biblioteca — CRUD REST (M8 · AE2)</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background-color: #f8fafc; color: #0f172a; padding: 40px 20px; min-height: 100vh;
          display: flex; flex-direction: column;
        }
        .container { max-width: 820px; margin: 0 auto; width: 100%; }
        .header-card {
          background: #ffffff; padding: 20px 24px; border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); margin-bottom: 20px;
        }
        .header-card h1 { font-size: 1.5rem; font-weight: 800; color: #000; }
        .header-card p { color: #64748b; font-size: 0.85rem; margin-top: 2px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 40px; }
        @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
        .card { background: #ffffff; padding: 24px; border-radius: 16px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); }
        .card h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 8px; }
        .endpoints-title { color: #64748b; font-size: 0.85rem; margin-bottom: 12px; }
        .endpoint-list { list-style: none; margin-bottom: 20px; font-family: monospace; font-size: 0.9rem; }
        .endpoint-list li { margin-bottom: 6px; color: #334155; }
        .endpoint-list strong { display: inline-block; width: 55px; color: #0f172a; }
        .btn-cat {
          display: inline-block; background-color: #2563eb; color: #fff;
          padding: 10px 18px; border-radius: 10px; text-decoration: none;
          font-weight: 600; font-size: 0.9rem;
        }
        .practices-list { list-style: none; font-size: 0.9rem; color: #334155; line-height: 1.8; }
        .footer-note { font-size: 0.8rem; color: #64748b; margin-top: auto; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header-card">
          <h1>Biblioteca — CRUD REST (M8 · AE2)</h1>
          <p>Express + File System (catalogo.json)</p>
        </div>
        <div class="grid">
          <div class="card">
            <h2>Libros</h2>
            <p class="endpoints-title">Endpoints:</p>
            <ul class="endpoint-list">
              <li><strong>GET</strong> /libros</li>
              <li><strong>POST</strong> /libros</li>
              <li><strong>PUT</strong> /libros/:id</li>
              <li><strong>DELETE</strong> /libros/:id</li>
            </ul>
            <a href="/libros-vista" class="btn-cat">Ver catálogo</a>
          </div>
          <div class="card">
            <h2>Buenas prácticas</h2>
            <ul class="practices-list">
              <li>• Content-Type: application/json</li>
              <li>• Códigos: 200 · 201 · 400 · 404</li>
              <li>• Lectura/Escritura asíncrona (fs/promises)</li>
              <li>• Respuestas: { ok, data | mensaje }</li>
            </ul>
          </div>
        </div>
        <p class="footer-note">Sugerencia: versiona opcionalmente como /api/v1/libros</p>
      </div>
    </body>
    </html>
  `;
  res.send(html);
});

// 2. Vista de Catálogo (Tabla gráfica)
app.get('/libros-vista', async (_req, res) => {
  try {
    const libros = await leerCatalogo();
    const filasHtml = libros.map(libro => `
      <div class="table-row">
        <div class="col-id">${libro.id}</div>
        <div class="col-title">${libro.titulo}</div>
        <div class="col-author">${libro.autor}</div>
        <div class="col-year">${libro.anio}</div>
        <div class="col-actions">
          <a href="/libro-form?id=${libro.id}" class="btn-action">Editar</a>
          <button onclick="eliminarLibro(${libro.id})" class="btn-action btn-del">Eliminar</button>
        </div>
      </div>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Libros — Catálogo</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: #f8fafc; color: #1e293b; padding: 40px 20px; min-height: 100vh;
            display: flex; flex-direction: column;
          }
          .container { max-width: 820px; margin: 0 auto; width: 100%; }
          .header-card {
            background: #ffffff; padding: 20px 24px; border-radius: 16px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03); margin-bottom: 16px;
          }
          .header-card h1 { font-size: 1.5rem; font-weight: 800; color: #000; }
          .header-card p { color: #64748b; font-size: 0.85rem; margin-top: 2px; font-family: monospace; }
          .btn-new {
            display: inline-block; background-color: #3b82f6; color: #ffffff;
            padding: 8px 16px; border-radius: 10px; text-decoration: none;
            font-weight: 600; font-size: 0.875rem; margin-bottom: 24px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          }
          .table-header {
            display: grid; grid-template-columns: 60px 1fr 1fr 80px 140px;
            padding: 12px 24px; font-weight: 700; color: #334155; font-size: 0.95rem;
          }
          .table-row {
            display: grid; grid-template-columns: 60px 1fr 1fr 80px 140px;
            background: #ffffff; padding: 16px 24px; border-radius: 12px;
            margin-bottom: 10px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
            font-size: 0.9rem; align-items: center;
          }
          .col-id { font-weight: 500; color: #334155; }
          .col-title { font-weight: 500; color: #0f172a; }
          .col-author { color: #475569; }
          .col-year { color: #334155; }
          .btn-action { color: #2563eb; text-decoration: none; font-size: 0.825rem; font-weight: 600; margin-right: 8px; background: none; border: none; cursor: pointer; }
          .btn-del { color: #ef4444; }
          .footer-info { margin-top: 40px; font-size: 0.8rem; color: #64748b; line-height: 1.8; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header-card">
            <h1>Libros</h1>
            <p>GET /libros</p>
          </div>

          <a href="/libro-form" class="btn-new">Nuevo libro</a>

          <div class="table-header">
            <div>ID</div>
            <div>Título</div>
            <div>Autor</div>
            <div>Año</div>
            <div>Acciones</div>
          </div>

          ${filasHtml}

          <div class="footer-info">
            <p>Acciones por fila (UI sugerida): [Editar] [Eliminar]</p>
            <p>Estados esperados: 200 OK · 404 Not Found (si no existe ID)</p>
          </div>
        </div>

        <script>
          async function eliminarLibro(id) {
            if (!confirm('¿Desea eliminar el libro con ID ' + id + '?')) return;
            const res = await fetch('/libros/' + id, { method: 'DELETE' });
            if (res.ok) window.location.reload();
            else alert('Error al eliminar');
          }
        </script>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    res.status(500).send('Error al cargar catálogo');
  }
});

// 3. Vista de Formulario Crear/Editar (Solicitada en la última imagen)
app.get('/libro-form', async (req, res) => {
  const id = req.query.id ? Number(req.query.id) : null;
  let libro = { titulo: '', autor: '', anio: '' };

  if (id) {
    const libros = await leerCatalogo();
    const encontrado = libros.find(l => l.id === id);
    if (encontrado) libro = encontrado;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Libro — Crear/Editar</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background-color: #f8fafc; color: #1e293b; padding: 40px 20px; min-height: 100vh;
          display: flex; flex-direction: column;
        }
        .container { max-width: 820px; margin: 0 auto; width: 100%; }
        .header-card {
          background: #ffffff; padding: 20px 24px; border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03); margin-bottom: 24px;
        }
        .header-card h1 { font-size: 1.5rem; font-weight: 800; color: #000; }
        .header-card p { color: #64748b; font-size: 0.85rem; margin-top: 2px; font-family: monospace; }
        
        .form-card {
          background: #ffffff; padding: 28px; border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03); margin-bottom: 24px;
        }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; font-size: 0.9rem; font-weight: 600; margin-bottom: 8px; color: #334155; }
        .form-control {
          width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px;
          font-size: 0.9rem; outline: none; background-color: #fff; color: #0f172a;
        }
        .form-control::placeholder { color: #94a3b8; }
        .form-control-short { max-width: 200px; }
        
        .btn-group { display: flex; gap: 12px; margin-top: 28px; }
        .btn-submit {
          background-color: #3b82f6; color: #ffffff; padding: 10px 20px;
          border-radius: 8px; border: none; font-weight: 600; font-size: 0.9rem; cursor: pointer;
        }
        .btn-cancel {
          background-color: #ffffff; color: #334155; padding: 10px 20px;
          border-radius: 8px; border: 1px solid #e2e8f0; font-weight: 600; font-size: 0.9rem;
          text-decoration: none; display: inline-block;
        }
        .footer-info { font-size: 0.8rem; color: #64748b; line-height: 1.8; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header-card">
          <h1>Libro — Crear/Editar</h1>
          <p>POST /libros · PUT /libros/:id</p>
        </div>

        <div class="form-card">
          <form id="libroForm">
            <div class="form-group">
              <label>Título</label>
              <input type="text" id="titulo" class="form-control" placeholder="Ej: Cien años de soledad" value="${libro.titulo}" required>
            </div>

            <div class="form-group">
              <label>Autor</label>
              <input type="text" id="autor" class="form-control" placeholder="Ej: Gabriel García Márquez" value="${libro.autor}" required>
            </div>

            <div class="form-group">
              <label>Año</label>
              <input type="number" id="anio" class="form-control form-control-short" placeholder="1967" value="${libro.anio}" required>
            </div>

            <div class="btn-group">
              <button type="submit" class="btn-submit">Guardar</button>
              <a href="/libros-vista" class="btn-cancel">Cancelar</a>
            </div>
          </form>
        </div>

        <div class="footer-info">
          <p>Validación: título/autor obligatorios · año entero</p>
          <p>Respuestas: 201 Created (POST) · 200 OK (PUT) · 400/404 en errores</p>
        </div>
      </div>

      <script>
        document.getElementById('libroForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const id = ${id ? id : 'null'};
          const payload = {
            titulo: document.getElementById('titulo').value,
            autor: document.getElementById('autor').value,
            anio: parseInt(document.getElementById('anio').value, 10)
          };

          const url = id ? '/libros/' + id : '/libros';
          const method = id ? 'PUT' : 'POST';

          const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (res.ok) {
            window.location.href = '/libros-vista';
          } else {
            const err = await res.json();
            alert('Error: ' + err.mensaje);
          }
        });
      </script>
    </body>
    </html>
  `;
  res.send(html);
});

// 4. API Endpoints (REST)
app.get('/libros', async (req, res) => {
  try {
    const libros = await leerCatalogo();
    res.status(200).json({ ok: true, data: libros });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al leer catálogo' });
  }
});

app.post('/libros', async (req, res) => {
  try {
    const { titulo, autor, anio } = req.body;
    if (!titulo || typeof titulo !== 'string' || !titulo.trim() ||
        !autor || typeof autor !== 'string' || !autor.trim() ||
        !Number.isInteger(anio)) {
      return res.status(400).json({ ok: false, mensaje: 'Título, autor obligatorios y año entero' });
    }
    const libros = await leerCatalogo();
    const nuevoId = libros.length > 0 ? Math.max(...libros.map(l => l.id)) + 1 : 1;
    const nuevoLibro = { id: nuevoId, titulo: titulo.trim(), autor: autor.trim(), anio };
    libros.push(nuevoLibro);
    await escribirCatalogo(libros);
    res.status(201).json({ ok: true, data: nuevoLibro });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al guardar libro' });
  }
});

app.put('/libros/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { titulo, autor, anio } = req.body;
    if (!Number.isInteger(id) || id <= 0 || !titulo || !autor || !Number.isInteger(anio)) {
      return res.status(400).json({ ok: false, mensaje: 'Datos o ID inválidos' });
    }
    const libros = await leerCatalogo();
    const idx = libros.findIndex(l => l.id === id);
    if (idx === -1) return res.status(404).json({ ok: false, mensaje: `Libro ID ${id} no existe` });

    libros[idx] = { id, titulo: titulo.trim(), autor: autor.trim(), anio };
    await escribirCatalogo(libros);
    res.status(200).json({ ok: true, data: libros[idx] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar libro' });
  }
});

app.delete('/libros/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, mensaje: 'ID inválido' });
    }
    const libros = await leerCatalogo();
    const idx = libros.findIndex(l => l.id === id);
    if (idx === -1) return res.status(404).json({ ok: false, mensaje: `Libro ID ${id} no existe` });

    const [eliminado] = libros.splice(idx, 1);
    await escribirCatalogo(libros);
    res.status(200).json({ ok: true, data: eliminado });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar libro' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado correctamente en http://localhost:${PORT}`);
});