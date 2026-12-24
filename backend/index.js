import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import {
  modificarUsuario,
  modificarEventos,
  deleteUser,
  deleteEvent,
  newEvent,
  newUser,
  login,
  getEventos,
  getUsers,
  getEventById,
} from "./db.js";
dotenv.config();
const server = express();
server.use(cors());
server.use(express.json());

server.get("/bologna_parvenza/events", (req, res) => {
  const filtro = {};
  if (req.query.from === "today") {
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    filtro.startDate = { $gte: oggi };
  }
  getEventos(filtro)
    .then((eventi) => res.json(eventi))
    .catch(() => res.status(500).json({ err: "errore!" }));
});
server.get("/bologna_parvenza/events/:id", async (req, response, next) => {
  let { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id)) {
    return next(true);
  }
  try {
    let evento = await getEventById(id);

    if (evento) {
      return response.json(evento);
    }
    response.status(404).json({ error: "Evento no encontrado" });
  } catch (e) {
    response.status(500).json({ error: "error nel server" });
  }
});

server.post("/bologna_parvenza/login", async (req, response, next) => {
  let { email, password } = req.body;
  if (email == undefined || password == undefined) {
    return next(true);
  }
  try {
    let baseUser = await login(email);
    if (!baseUser) {
      return response.sendStatus(401);
    }
    let valido = await bcrypt.compare(password.toString(), baseUser.password);
    if (!valido) {
      return response.sendStatus(403);
    }
    let token = jwt.sign({ id: baseUser._id }, process.env.SECRET);

    response.json({ token, name: baseUser.name });
  } catch (e) {
    response.status(500);
    response.json({ e: "error" });
  }
});
server.use(autorizar);
server.get("/bologna_parvenza/my-events", (req, res) => {
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);

  getEventos({
    organizer: { $in: [req.id, new ObjectId(req.id)] },
    startDate: { $gte: oggi },
  })
    .then((eventi) => res.json(eventi))
    .catch(() => res.status(500).json({ err: "errore!" }));
});
server.get("/bologna_parvenza/users", async (req, response) => {
  try {
    let users = await getUsers();
    return response.json(users);
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
server.put("/bologna_parvenza/users/:id", async (req, response, next) => {
  let user = req.body;
  let { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id)) {
    return next(true);
  }
  if (user === undefined) {
    return next(true);
  }
  let newObject = {};

  const camposPermitidos = ["name", "email"];

  for (const campo of camposPermitidos) {
    if (user[campo] != undefined) {
      newObject[campo] = user[campo];
    }
  }
  if (Object.keys(newObject).length == 0) {
    return next(true);
  }
  try {
    const eventModified = await modificarUsuario(id, newObject);
    if (eventModified.matchedCount) {
      return response.sendStatus(204);
    }
    response.status(404);
    return response.json({ error: "users non trovato" });
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
server.put("/bologna_parvenza/events/:id", async (req, response, next) => {
  let evento = req.body;
  let { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id)) {
    return next(true);
  }
  let objNew = {};
  if (evento === undefined) {
    return next(true);
  }

  const camposPermitidos = [
    "title",
    "description",
    "category",
    "startDate",
    "address",
  ];
  for (const campo of camposPermitidos) {
    if (evento[campo] != undefined) {
      objNew[campo] = evento[campo];
    }
  }

  if (objNew.startDate != undefined) {
    const data = new Date(objNew.startDate);
    if (isNaN(data.getTime())) {
      return next(true);
    }
    objNew.startDate = data;
  }
  if (Object.keys(objNew).length == 0) {
    return next(true);
  }

  try {
    let newObject = await modificarEventos(id, objNew);
    if (newObject.matchedCount) {
      return response.sendStatus(204);
    }
    response.sendStatus(404);
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
server.post("/bologna_parvenza/event", async (req, response, next) => {
  let { title, category, description, startDate, address } = req.body;
  const data = new Date(startDate);
  if (
    title == undefined ||
    category == undefined ||
    description == undefined ||
    isNaN(data.getTime()) ||
    address == undefined
  ) {
    return next(true);
  }
  try {
    let organizer = req.id;
    let id = await newEvent({
      title,
      category,
      description,
      startDate: new Date(startDate),
      address,
      organizer,
    });
    response.status(201);
    response.json({ id });
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
server.post("/bologna_parvenza/user", async (req, response, next) => {
  let { name, email, password } = req.body;
  if (name == undefined || email == undefined || password == undefined) {
    return next(true);
  }
  try {
    let hash = await bcrypt.hash(password, 10);
    let id = await newUser({ name, email, password: hash });
    response.status(201);
    response.json({ id });
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
server.delete("/bologna_parvenza/users/:id", async (req, response, next) => {
  let { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id)) {
    return next(true);
  }
  try {
    const deleteElement = await deleteUser(id);
    if (deleteElement) {
      return response.sendStatus(204);
    }
    response.sendStatus(404);
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});

server.delete("/bologna_parvenza/events/:id", async (req, response, next) => {
  let { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id)) {
    return next(true);
  }
  try {
    const deleteEventOne = await deleteEvent(id);
    if (deleteEventOne) {
      return response.sendStatus(204);
    }
    response.sendStatus(404);
  } catch (e) {
    response.status(500);
    response.json({ error: "error nel server" });
  }
});
function autorizar(req, resp, next) {
  let { authorization } = req.headers;
  if (authorization == undefined) {
    return next(true);
  }
  let token = authorization.split(" ");
  if (token.length > 2 || token[0] != "Bearer") {
    return resp.sendStatus(401);
  }
  jwt.verify(token[1], process.env.SECRET, (error, datos) => {
    if (error) {
      return resp.sendStatus(401);
    }
    req.id = datos.id;
    next();
  });
}

server.use((error, peticion, respuesta, siguiente) => {
  if (error === true) {
    return respuesta.status(400).json({ error: "Petición no válida" });
  }
  respuesta.status(500).json({ error: "Error en el servidor" });
});
server.use((peticion, respuesta) => {
  respuesta.status(404).json({ error: "Ruta no encontrada" });
});

server.listen(process.env.PORT);
export default server;
