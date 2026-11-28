# Modelo general — EduInclusiva

Base de datos: **MongoDB** (Mongoose). Cuatro colecciones; las relaciones se guardan con `ObjectId`.

```mermaid
erDiagram
    USUARIO ||--o{ HORARIO : "publica (si es tutor)"
    USUARIO ||--o{ TUTORIA : "participa como estudiante"
    USUARIO ||--o{ TUTORIA : "participa como tutor"
    HORARIO ||--o| TUTORIA : "se reserva en"
    USUARIO ||--o{ MENSAJE : "envía"
    USUARIO ||--o{ MENSAJE : "recibe"

    USUARIO {
        ObjectId _id
        string nombre "requerido"
        string email "único, minúsculas"
        string password "hash bcrypt, select:false"
        string googleId "opcional, único"
        string rol "estudiante | tutor | admin"
        string estado "activo | suspendido"
        object perfil "nivel, materias, bio, accesibilidad[], accOtro"
        date createdAt
    }
    HORARIO {
        ObjectId _id
        ObjectId tutor "ref Usuario"
        string materia "3 a 80 caracteres"
        string fecha "AAAA-MM-DD, no pasada"
        string hora "HH:MM"
        number duracion "30 | 60 | 90 | 120"
        string modalidad "Virtual | Presencial"
        string estado "disponible | reservado"
    }
    TUTORIA {
        ObjectId _id
        ObjectId horario "ref Horario"
        ObjectId tutor "ref Usuario"
        ObjectId estudiante "ref Usuario"
        string materia
        string fecha
        string hora
        number duracion
        string modalidad
        string estado "agendada | realizada | cancelada"
    }
    MENSAJE {
        ObjectId _id
        ObjectId de "ref Usuario"
        ObjectId para "ref Usuario"
        string texto "1 a 2000 caracteres"
        date fecha
    }
```

## Entidad principal: Horario de tutoría

- **Qué es:** la oferta que publica un tutor.
- **Sobre ella** se hace el CRUD A1–A5.
- **Al reservarla,** un estudiante crea una **Tutoría** y el horario pasa de `disponible` a `reservado` en una sola operación atómica (`findOneAndUpdate`).
- **Validaciones** del modelo y de la API (`validaciones/esquemas.js`):
  - materia de 3 a 80 caracteres;
  - fecha con formato `AAAA-MM-DD`, que no sea pasada;
  - hora `HH:MM` que no haya pasado;
  - duración permitida (30, 60, 90 o 120 minutos);
  - modalidad Virtual o Presencial;
  - un tutor no puede tener dos horarios a la misma fecha y hora (índice único `tutor + fecha + hora`).

Los modelos están en `backend/src/models/`.
