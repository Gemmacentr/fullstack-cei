import { MongoClient, ObjectId } from "mongodb";
import dotenv from "dotenv";
dotenv.config();
function connect() {
  return MongoClient.connect(process.env.MONGO_URL);
}
// CRUD: Read (tutti) | HTTP: GET /events | Mongoose: find()
export function getEventos(filtro = {}) {
  return new Promise((ok, ko) => {
    let connection = null;
    connect()
      .then((connectionMongodb) => {
        connection = connectionMongodb;
        let connectionToMongo = connection
          .db("bologna_parvenza")
          .collection("events");
        return connectionToMongo.find(filtro).sort({ startDate: 1 }).toArray();
      })
      .then((prova) => ok(prova))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connection) {
          connection.close();
        }
      });
  });
}

// CRUD: Read ( uno ) | HTTP: GET /events/:id | Mongoose: findOne()
export function getEventById(id) {
  return new Promise((ok, ko) => {
    let connession = null;
    connect()
      .then((connectionMongodb) => {
        connession = connectionMongodb;
        const collection = connession
          .db("bologna_parvenza")
          .collection("events");
        return collection.findOne({ _id: new ObjectId(id) });
      })
      .then((evento) => ok(evento))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connession) {
          connession.close();
        }
      });
  });
}

// CRUD: Read ( tutti ) | HTTP: GET /users | Mongoose: find()
export function getUsers() {
  return new Promise((ok, ko) => {
    let connection = null;
    connect()
      .then((connectionMongodb) => {
        connection = connectionMongodb;
        let connectionToMongo = connection
          .db("bologna_parvenza")
          .collection("users");
        return connectionToMongo.find({}).toArray();
      })
      .then((prova) => ok(prova))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connection) {
          connection.close();
        }
      });
  });
}

// CRUD: patch/Put - modifica ( uno ) | HTTP: PATCH/PUT /users/:id | Mongoose: updateOne()
export function modificarUsuario(id, objChanged) {
  return new Promise((ok, ko) => {
    let connection = null;
    connect()
      .then((connectionMongodb) => {
        connection = connectionMongodb;
        let connectionToMongo = connection
          .db("bologna_parvenza")
          .collection("users");
        return connectionToMongo.updateOne(
          { _id: new ObjectId(id) },
          { $set: objChanged },
        );
      })
      .then(({ modifiedCount, matchedCount }) =>
        ok({ modifiedCount, matchedCount }),
      )
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connection) {
          connection.close();
        }
      });
  });
}

// CRUD: patch/Put - modifica ( uno ) | HTTP: PATCH/PUT /events/:id | Mongoose: updateOne()
export function modificarEventos(id, objChanged) {
  return new Promise((ok, ko) => {
    let connessione = null;
    connect()
      .then((connectionMongodb) => {
        connessione = connectionMongodb;
        let connectionToMongodb = connessione
          .db("bologna_parvenza")
          .collection("events");
        return connectionToMongodb.updateOne(
          { _id: new ObjectId(id) },
          { $set: objChanged },
        );
      })
      .then(({ modifiedCount, matchedCount }) =>
        ok({ modifiedCount, matchedCount }),
      )
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connessione) {
          connessione.close();
        }
      });
  });
}

// CRUD:  - ELIMINA ( uno ) | HTTP: DELETE /users/:id | Mongoose: deleteOne()
export function deleteUser(id) {
  return new Promise((ok, ko) => {
    let connession = null;
    connect()
      .then((connectionMongo) => {
        connession = connectionMongo;
        let connectionToMongo = connession
          .db("bologna_parvenza")
          .collection("users");
        return connectionToMongo.deleteOne({ _id: new ObjectId(id) });
      })
      .then(({ deletedCount }) => ok(deletedCount))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connession) {
          connession.close();
        }
      });
  });
}

// CRUD:  - ELIMINA ( uno ) | HTTP: DELETE /events/:id | Mongoose: deleteOne()
export function deleteEvent(id) {
  return new Promise((ok, ko) => {
    let connession = null;
    connect()
      .then((connectionMongo) => {
        connession = connectionMongo;
        let connectionToMongo = connession
          .db("bologna_parvenza")
          .collection("events");
        return connectionToMongo.deleteOne({ _id: new ObjectId(id) });
      })
      .then(({ deletedCount }) => ok(deletedCount))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connession) {
          connession.close();
        }
      });
  });
}

// CRUD:  - Aggiungi ( uno ) | HTTP: POST /events | Mongoose: insertOne()
export function newEvent(objetEvent) {
  return new Promise((ok, ko) => {
    let connessione = null;
    connect()
      .then((client) => {
        connessione = client;
        const collection = connessione
          .db("bologna_parvenza")
          .collection("events");
        return collection.insertOne(objetEvent);
      })
      .then(({ insertedId }) => ok(insertedId))
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connessione) {
          connessione.close();
        }
      });
  });
}
// CRUD:  - Aggiungi ( uno ) | HTTP: POST /users | Mongoose: insertOne()
export function newUser(objetEvent) {
  return new Promise((ok, ko) => {
    let connessione = null;
    connect()
      .then((client) => {
        connessione = client;
        const collection = connessione
          .db("bologna_parvenza")
          .collection("users");
        return collection.insertOne(objetEvent);
      })
      .then(({ insertedId }) => {
        ok(insertedId);
      })
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connessione) {
          connessione.close();
        }
      });
  });
}

// CRUD:  - REAd ( uno ) | HTTP: POST /users | Mongoose: findOne()
export function login(email) {
  return new Promise((ok, ko) => {
    let connession = null;
    connect()
      .then((mondoDBconnession) => {
        connession = mondoDBconnession;
        const collection = connession
          .db("bologna_parvenza")
          .collection("users");
        return collection.findOne({ email });
      })
      .then((user) => {
        ok(user);
      })
      .catch((err) => {
        ko({ err: "errore!" });
      })
      .finally(() => {
        if (connession) {
          connession.close();
        }
      });
  });
}
