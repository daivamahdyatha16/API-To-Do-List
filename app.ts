// =========================
// 1. IMPORT
// =========================

// Framework backend Express
import express from "express";

// TypeScript types dari Express
import type { Application, Request, Response } from "express";

// Ambil isi file JSON ke memory
import todos from "./todolist.data.json" with { type: "json" };

// Module bawaan Node.js untuk baca/tulis file
import fs from "node:fs";

// =========================
// 2. TYPE
// =========================

// Blueprint bentuk data Todo
type TTodoItem = {
  id: number;
  title: string;
  isDone: boolean;
};

// =========================
// 3. CONFIGURATION
// =========================

// Lokasi file JSON
const todosPATH = "./todolist.data.json";

// Port server
const PORT: number = 8000;

// Membuat aplikasi Express
const app: Application = express();

// =========================
// 4. MIDDLEWARE
// =========================

// Mengubah JSON request menjadi req.body
app.use(express.json());

/*
POSTMAN

{
  "title":"Belajar Express",
  "isDone":false
}

↓

req.body
*/

app.use(express.urlencoded({ extended: true }));

// =========================
// 5. HELPER FUNCTION
// =========================

/*
Mencari todo berdasarkan id

findTodoById(2)

↓

{
 id:2,
 title:"Tidur",
 isDone:false
}
*/

const findTodoById = (id: number) => {
  return todos.find((todo: TTodoItem) => todo.id === id);
};

/*
Membuat id baru

Data sekarang:

[
 {id:1},
 {id:2},
 {id:3}
]

↓

ambil item terakhir

↓

id = 3

↓

return 4
*/

const handleIDGeneration = (): number => {
const lastTodo = todos[todos.length - 1];

  return lastTodo ? lastTodo.id + 1 : 1;
};

// =========================
// 6. ROUTE HOME
// =========================

app.get("/", (req: Request, res: Response) => {
  res.send({
    message: "Welcome to ToDoList API",
  });
});

// =========================
// 7. GET ALL TODOS
// =========================

/*
GET /todos

↓

mengembalikan seluruh isi todos
*/

app.get("/todos", (req: Request, res: Response) => {
  res.send({
    status: 200,
    message: "Success get all todos",
    data: todos,
  });
});

// =========================
// 8. GET TODO BY ID
// =========================

/*
GET /todos/2

↓

id = 2

↓

findTodoById(2)

↓

kembalikan data todo
*/

app.get("/todos/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  const existingTodo = findTodoById(Number(id));

  if (existingTodo) {
    res.send({
      message: `Todo dengan id ${id} ditemukan`,
      data: existingTodo,
    });
  } else {
    res.status(404).send({
      message: `Todo dengan id ${id} tidak ditemukan`,
    });
  }
});

// =========================
// 9. CREATE TODO
// =========================

/*
POST /todos

Body:

{
  "title":"Belajar Express",
  "isDone":false
}
*/

app.post("/todos", (req: Request, res: Response) => {
  // STEP 1
  // Generate id baru

  /*
  handleIDGeneration()

  ↓

  4
  */

  // STEP 2
  // Gabungkan id dengan req.body

  /*
  req.body

  {
    title:"Belajar Express",
    isDone:false
  }

  ↓

  newTodo

  {
    id:4,
    title:"Belajar Express",
    isDone:false
  }
  */

  const newTodo = {
    id: handleIDGeneration(),
    ...req.body,
  };

  // STEP 3
  // Tambahkan ke array lama

  /*
  todos

  [
    {id:1},
    {id:2},
    {id:3}
  ]

  ↓

  [...todos,newTodo]

  [
    {id:1},
    {id:2},
    {id:3},
    {id:4}
  ]
  */

  const updatedTodos = [...todos, newTodo];

  // STEP 4
  // Simpan ke file JSON

  fs.writeFile(todosPATH, JSON.stringify(updatedTodos), (err) => {
    if (err) {
      return res.status(500).send({
        message: "Gagal menambahkan todo",
        error: err.message,
      });
    }

    // STEP 5
    // Kirim response ke client

    res.send({
      message: `Berhasil menambahkan todo ${newTodo.title}`,
      data: newTodo,
    });
  });
});

// =========================
// 10. PUT
// =========================

/*
PUT = replace seluruh object

PUT /todos/2

Body:

{
  "title":"Belajar TS",
  "isDone":true
}

↓

{
  id:2,
  title:"Belajar TS",
  isDone:true
}
*/

app.put("/todos/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  const updatedTodo = {
    id: Number(id),
    ...req.body,
  };

  const putTodo = todos.map((todo) =>
    todo.id === Number(id) ? updatedTodo : todo,
  );

  fs.writeFile(todosPATH, JSON.stringify(putTodo, null, 2), (err) => {
    if (err) {
      return res.status(500).send({
        message: "Gagal menyimpan data baru",
      });
    }

    res.send({
      message: `Replace todo id ${id}`,
      data: updatedTodo,
    });
  });
});

// =========================
// 11. PATCH
// =========================

/*
PATCH = update sebagian

PATCH /todos/2

Body:

{
  "isDone":true
}

↓

hanya field itu yang berubah
*/

app.patch("/todos/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  const patchTodo = todos.map((todo) =>
    todo.id === Number(id)
      ? {
          ...todo,
          ...req.body,
        }
      : todo
  );

  fs.writeFile(
    todosPATH,
    JSON.stringify(patchTodo, null, 2),
    (err) => {
      if (err) {
        return res.status(500).send({
          message: "Gagal menyimpan data baru",
        });
      }

      res.send({
        message: `Update sebagian todo id ${id}`,
        data: patchTodo.find(
          (todo) => todo.id === Number(id)
        ),
      });
    }
  );
});

// =========================
// 12. DELETE
// =========================

/*
DELETE /todos/2

↓

hapus todo id 2
*/

app.delete("/todos/:id", (req: Request, res: Response) => { //untuk delete
  const { id } = req.params; // untuk mengambil id dari url
  const deletedTodo = todos.filter((todo) => todo.id !== Number(id)); // menghapus todo dengan id yang dikirim
  fs.writeFile(todosPATH, JSON.stringify(deletedTodo), (err) => { // simpan ke file
    if (err) { // jika error
      return res.status(500).send({
        message: "Gagal menghapus todo",
      });
    } else {
      res.send({
        message: `Delete todo id ${id}`,
      });
    } 
  });
});

// =========================
// 13. RUN SERVER
// =========================

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
