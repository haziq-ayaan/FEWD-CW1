import Datastore from "nedb-promises";

// When the automated tests run (NODE_ENV=test) the databases live in memory only,
// so tests never change the real data files.
const inMemory = process.env.NODE_ENV === "test";

const store = (filename) =>
  Datastore.create(inMemory ? {} : { filename, autoload: true });

export const taskDB = store("./db/tasks.db");
export const userDB = store("./db/users.db");
