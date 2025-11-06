const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = 3000;

// Middlewares
app.use(express.json()); 
app.use(express.static('public'));

// --- Configuración de Base de Datos SQLite ---
const db = new sqlite3.Database('./tareas.db', (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Conectado a la base de datos SQLite.');
        
        // Tabla con las nuevas columnas: categoria, fecha, hora
        db.run(`CREATE TABLE IF NOT EXISTS tareas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            categoria TEXT,       
            fecha TEXT,           
            hora TEXT,            
            completada INTEGER DEFAULT 0
        )`, (err) => {
            if (err) {
                console.error("Error al crear la tabla:", err.message);
            }
        });
    }
});


// --- Rutas (API Endpoints) ---

// 1. RUTA GET: Obtener todas las tareas
app.get('/api/tareas', (req, res) => {
    // Ordenar para mostrar las tareas más próximas o sin fecha al inicio
    db.all("SELECT * FROM tareas ORDER BY CASE WHEN fecha IS NULL OR fecha = '' THEN 1 ELSE 0 END, fecha ASC, hora ASC, id DESC", [], (err, rows) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.json(rows); 
    });
});

// 2. RUTA POST: Agregar una nueva tarea
app.post('/api/tareas', (req, res) => {
    const { titulo, categoria, fecha, hora } = req.body; 
    
    if (!titulo) {
        res.status(400).json({ "error": "El título es obligatorio." });
        return;
    }
    
    // Consulta SQL con los nuevos campos
    db.run(`INSERT INTO tareas (titulo, categoria, fecha, hora) VALUES (?, ?, ?, ?)`, 
           [titulo, categoria, fecha, hora], 
           function(err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.json({ id: this.lastID, titulo, categoria, fecha, hora, completada: 0 }); 
    });
});

// 3. RUTA DELETE: Eliminar una tarea
app.delete('/api/tareas/:id', (req, res) => {
    const id = req.params.id;
    
    db.run(`DELETE FROM tareas WHERE id = ?`, id, function(err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ "error": "Tarea no encontrada." });
        } else {
            res.json({ "message": `Tarea con ID ${id} eliminada` });
        }
    });
});

// Inicia el Servidor
app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});