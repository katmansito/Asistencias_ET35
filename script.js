const KEY = 'et35-simple-v1';
let db;
let demo;
let cursosDemo = [];
let nombresDemo = [];
let marcas = {};
const $ = id => document.getElementById(id);

const nombresExoticos = [
    'Aarav', 'Althea', 'Amaru', 'Anouk', 'Azrael', 'Boreal', 'Cael', 'Cintia',
    'Darian', 'Eirene', 'Elian', 'Fayruz', 'Gael', 'Hanan', 'Iker', 'Inara',
    'Ixchel', 'Jareth', 'Kaled', 'Leira', 'Lir', 'Mael', 'Naia', 'Narek',
    'Oberon', 'Oria', 'Quirino', 'Soren', 'Tadeo', 'Zafir'
];

const apellidosExoticos = [
    'Abaroa', 'Borelli', 'Cazador', 'Delacroix', 'Echeverría', 'Fioravanti',
    'Galarza', 'Halphen', 'Iriarte', 'Jazmín', 'Kauffmann', 'Lautaro',
    'Miraval', 'Navarra', 'Oquendo', 'Peregrino', 'Quinteros', 'Rivadavia',
    'Santoro', 'Talamonti', 'Umbra', 'Valdovino', 'Waldemar', 'Ximénez',
    'Yáñez', 'Zabala', 'Astor', 'Beltrán', 'Corvalán', 'Dante'
];

async function cargarBaseDeDatos() {
    let base;

    try {
        const respuesta = await fetch('database.json');
        if (!respuesta.ok) throw new Error('No se pudo cargar database.json');
        base = await respuesta.json();
    } catch (error) {
        base = {
            cursos: ['1° A', '1° B', '2° A', '2° B', '3° A', '3° B', '4° A', '4° B', '5° A', '5° B', '6° A', '6° B'],
            nombres: ['Martina Gómez', 'Tomás Rodríguez', 'Lucía Fernández', 'Mateo González', 'Sofía Martínez', 'Benjamín López', 'Valentina Pérez', 'Sebastián García', 'Emma Fernández', 'Joaquín Díaz', 'Camila Romero', 'Thiago Silva', 'Mía Torres', 'Felipe Sánchez', 'Catalina Ruiz', 'Nicolás Álvarez', 'Isabella Castro', 'Agustín Flores', 'Antonella Molina', 'Santino Vargas', 'Julia Medina', 'Lautaro Herrera', 'Milagros Acuña', 'Bruno Navarro', 'Renata Ramos', 'Maximiliano Rojas', 'Emma Vega', 'Dante Morales', 'Paula Ortiz', 'Lucas Pereyra'],
            registros: [],
            t: .5,
            r: .5
        };
    }

    cursosDemo = base.cursos;
    nombresDemo = base.nombres;
    const alumnosDemo = generarAlumnosPorCurso(cursosDemo);
    demo = { cursos: cursosDemo, alumnos: alumnosDemo, registros: base.registros || [], t: base.t ?? .5, r: base.r ?? .5 };

    try {
        db = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(JSON.stringify(demo));
    } catch (e) {
        db = JSON.parse(JSON.stringify(demo));
    }

    if (!Array.isArray(db.cursos)) db.cursos = [];
    const cursosExistentes = db.cursos.filter(c => c !== '5° 1ª');
    db.cursos = [...new Set(demo.cursos.concat(cursosExistentes))];

    if (Array.isArray(db.alumnos)) {
        db.alumnos.forEach(a => {
            if (a.c === '5° 1ª') a.c = '5° A';
        });
    }

    if (Array.isArray(db.registros)) {
        db.registros.forEach(r => {
            if (r.c === '5° 1ª') r.c = '5° A';
        });
    }

    if (!Array.isArray(db.alumnos)) db.alumnos = [];

    // Los nombres de ejemplo pasan a ser únicos entre cursos.
    db.cursos.forEach((curso, indiceCurso) => {
        const alumnosDelCurso = db.alumnos.filter(a => a.c === curso);
        const demoDelCurso = alumnosDemo.filter(a => a.c === curso);
        if (demoDelCurso.length === 0) return;

        alumnosDelCurso.forEach((alumno, indiceNombre) => {
            if (indiceNombre < 30) alumno.n = demoDelCurso[indiceNombre].n;
        });
    });

    let siguienteId = Math.max(0, ...db.alumnos.map(a => Number(a.id) || 0)) + 1;
    db.cursos.forEach(c => {
        const alumnosDelCurso = db.alumnos.filter(a => a.c === c);
        const demoDelCurso = alumnosDemo.filter(a => a.c === c);
        if (demoDelCurso.length === 0) return;

        for (let i = alumnosDelCurso.length; i < 30; i++) {
            db.alumnos.push({ id: siguienteId++, n: demoDelCurso[i].n, c });
        }
    });

    save();
    init();
}

function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
}

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fechaHoy() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function opciones(id, arr, first) {
    const el = $(id);
    const old = el.value;
    el.innerHTML = (first ? [first] : []).concat(arr).map(x => '<option>' + esc(x) + '</option>').join('');
    if ([...el.options].some(o => o.value === old)) el.value = old;
}

function init() {
    if ($('curso')) opciones('curso', db.cursos);
    if ($('filtroCurso')) opciones('filtroCurso', db.cursos, 'Todos');
    if ($('cursoNuevo')) opciones('cursoNuevo', db.cursos);
    if ($('fecha') && !$('fecha').value) $('fecha').value = fechaHoy();
    if ($('valorT')) $('valorT').value = db.t;
    if ($('valorR')) $('valorR').value = db.r;
    if ($('lista')) renderLista();
    if ($('alumnosLista')) renderAlumnos();
    if ($('tabla')) renderResumen();
}

function renderLista() {
    if (!$('curso') || !$('fecha') || !$('lista')) return;

    const c = $('curso').value;
    const d = $('fecha').value;
    const old = db.registros.find(x => x.c === c && x.d === d);

    marcas = {};
    db.alumnos.filter(a => a.c === c).forEach(a => marcas[a.id] = old?.m[a.id] || 'P');

    $('lista').innerHTML = db.alumnos.filter(a => a.c === c).map(a => `
        <div class="person">
            <b>${esc(a.n)}</b>
            <div class="marks">
                ${['P', 'A', 'T', 'R'].map(v => `
                    <button type="button" class="mark ${marcas[a.id] === v ? 'chosen' : ''}" data-id="${a.id}" data-v="${v}">${v}</button>
                `).join('')}
            </div>
        </div>
    `).join('') || '<p>No hay alumnos en este curso. Agregalos en Alumnos.</p>';

    document.querySelectorAll('.mark').forEach(b => {
        b.onclick = () => {
            marcas[b.dataset.id] = b.dataset.v;
            document.querySelectorAll('.mark[data-id="' + b.dataset.id + '"]').forEach(x => {
                x.classList.toggle('chosen', x === b);
            });
        };
    });
}

function guardar() {
    const c = $('curso')?.value;
    const d = $('fecha')?.value;

    if (!c || !d) {
        if ($('mensaje')) $('mensaje').textContent = 'Elegí curso y fecha.';
        return;
    }

    const i = db.registros.findIndex(x => x.c === c && x.d === d);
    const obj = { c, d, m: { ...marcas } };

    if (i < 0) db.registros.push(obj);
    else db.registros[i] = obj;

    save();
    if ($('mensaje')) $('mensaje').textContent = 'Asistencia guardada.';
    renderResumen();
}

function valor(id, p) {
    let n = 0;

    db.registros.forEach(x => {
        if (!x.m[id]) return;

        const m = +x.d.slice(5, 7);
        const ok = p === 'anio'
            || p === 'b1' && [3, 4].includes(m)
            || p === 'b2' && [5, 6].includes(m)
            || p === 'b3' && [8, 9].includes(m)
            || p === 'b4' && [10, 11, 12].includes(m);

        if (ok) {
            const v = x.m[id];
            n += v === 'A' ? 1 : v === 'T' ? db.t : v === 'R' ? db.r : 0;
        }
    });

    return n;
}

function renderResumen() {
    if (!$('tabla') || !$('filtroCurso') || !$('periodo')) return;

    const c = $('filtroCurso').value;
    const p = $('periodo').value;
    const al = db.alumnos.filter(a => c === 'Todos' || a.c === c);

    $('tabla').innerHTML = `
        <div class="stats">
            <div class="stat">Alumnos<b>${al.length}</b></div>
            <div class="stat">Asistencias guardadas<b>${db.registros.length}</b></div>
            <div class="stat">Faltas acumuladas<b>${al.reduce((s, a) => s + valor(a.id, p), 0).toFixed(2)}</b></div>
        </div>
        <table>
            <tr><th>Alumno</th><th>Curso</th><th>Inasistencias</th><th>Estado</th></tr>
            ${al.map(a => {
                const n = valor(a.id, p);
                const alerta = n > 5 && p !== 'anio';
                return `<tr>
                    <td>${esc(a.n)}</td>
                    <td>${esc(a.c)}</td>
                    <td>${n.toFixed(2)}</td>
                    <td>${alerta ? 'No regular' : n >= 5 ? 'En alerta' : 'Regular'}</td>
                </tr>`;
            }).join('')}
        </table>
        <p class="small">Cálculo orientativo con los datos cargados. Bimestres: mar-abr, may-jun, ago-sep y oct-dic.</p>
    `;
}

function renderAlumnos() {
    if (!$('alumnosLista')) return;

    $('alumnosLista').innerHTML = db.alumnos.map(a => `
        <div class="person">
            <span>${esc(a.n)} — ${esc(a.c)}</span>
            <button type="button" data-borrar="${a.id}">Eliminar</button>
        </div>
    `).join('');

    document.querySelectorAll('[data-borrar]').forEach(b => {
        b.onclick = () => {
            if (confirm('¿Eliminar alumno?')) {
                db.alumnos = db.alumnos.filter(a => a.id != b.dataset.borrar);
                db.registros.forEach(r => delete r.m[b.dataset.borrar]);
                save();
                init();
            }
        };
    });
}

function activarBotonAsistencia(id, valor) {
    marcas[id] = valor;
    document.querySelectorAll('.mark[data-id="' + id + '"]').forEach(boton => {
        boton.classList.toggle('chosen', boton.dataset.v === valor);
    });
}

function mostrarPestana(boton) {
    const pestaña = boton.dataset.tab;

    document.querySelectorAll('nav button').forEach(b => {
        b.classList.toggle('on', b === boton);
        b.setAttribute('aria-selected', b === boton ? 'true' : 'false');
    });

    document.querySelectorAll('.tab').forEach(seccion => {
        seccion.classList.toggle('hidden', seccion.id !== pestaña);
    });

    if (pestaña === 'resumen') renderResumen();
}

function generarAlumnosPorCurso(cursos) {
    return cursos.flatMap((curso, indiceCurso) =>
        nombresExoticos.map((nombre, indiceNombre) => {
            const indiceNombreFinal = (indiceNombre + indiceCurso * 11) % nombresExoticos.length;
            const indiceApellido = (indiceNombre + indiceCurso * 7) % apellidosExoticos.length;
            return {
                id: indiceCurso * 30 + indiceNombre + 1,
                n: `${nombresExoticos[indiceNombreFinal]} ${apellidosExoticos[indiceApellido]}`,
                c: curso
            };
        })
    );
}

function iniciarEventos() {
    if ($('curso')) $('curso').onchange = renderLista;
    if ($('fecha')) $('fecha').onchange = renderLista;
    if ($('guardar')) $('guardar').onclick = guardar;

    if ($('todos')) $('todos').onclick = () => {
        Object.keys(marcas).forEach(id => activarBotonAsistencia(id, 'P'));
    };

    if ($('filtroCurso')) $('filtroCurso').onchange = renderResumen;
    if ($('periodo')) $('periodo').onchange = renderResumen;

    if ($('agregar')) $('agregar').onclick = () => {
        const nombre = $('nombre').value.trim();
        const curso = $('cursoNuevo').value;

        if (!nombre) {
            alert('Escribí el nombre.');
            return;
        }

        db.alumnos.push({ id: Date.now(), n: nombre, c: curso });
        $('nombre').value = '';
        save();
        init();
    };

    if ($('guardarConfig')) $('guardarConfig').onclick = () => {
        const t = +$('valorT').value;
        const r = +$('valorR').value;

        if (t < 0 || t > 1 || r < 0 || r > 1) {
            alert('Usá valores entre 0 y 1.');
            return;
        }

        db.t = t;
        db.r = r;
        save();
        renderResumen();
        alert('Valores guardados');
    };

    if ($('reiniciar')) $('reiniciar').onclick = () => {
        if (confirm('Se borrarán los cambios. ¿Continuar?')) {
            db = JSON.parse(JSON.stringify(demo));
            save();
            init();
        }
    };
}

iniciarEventos();
cargarBaseDeDatos();
