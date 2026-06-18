import express, { request } from "express";
import todos from "./todolist.data.json" with { type: "json" };
import fs from "node:fs";
const todosPATH = "./todolist.data.json";
const PORT = 8000;
const app = express();
app.use(express.json()); //ini untuk
app.use(express.urlencoded({ extended: true }));
// cari 1 todo berdasarkan id
const findTodoById = (id) => {
    return todos.find((todo) => todo.id === id);
};
const handleIDGeneration = () => {
    const lastTodo = todos[todos.length - 1];
    return lastTodo ? lastTodo.id + 1 : 1;
};
app.get("/", (req, res) => {
    res.send({ message: "Welcome to ToDoList API" });
});
//get
app.get("/todos", (req, res) => {
    res.send({
        status: 200,
        message: "Success get all todos",
        data: todos,
    });
});
//get dengan id tertentu
//handling error data tidak ditemukan
app.get("/todos/:id", (req, res) => {
    const { id } = req.params;
    const existingTodo = findTodoById(Number(id));
    if (existingTodo) {
        res.send({
            message: `this endpoint will return todo item with id ${id}`,
            data: existingTodo,
        });
    }
    else {
        res.status(404).send({ message: `Todo with id ${id} not found` });
    }
});
//post
app.post("/todos", (req, res) => {
    const newTodo = {
        id: handleIDGeneration(),
        ...req.body,
    };
    fs.writeFile(todosPATH, JSON.stringify([...todos, newTodo]), (err) => {
        if (err) {
            res.send({
                message: "Gagal menambahkan todo baru",
                error: err.message,
            });
        }
    });
    res.send({
        message: `berhasil menambahkan todo baru dengan judul ${newTodo.title}`,
        data: newTodo,
    });
});
//put(update) : memakai seluruh request body utk replace data di database
app.put("/todos/:id", (req, res) => {
    const { id } = req.params;
    const updatedTodo = { id: Number(id), ...req.body };
    res.send({
        message: `this endpoint will update todo item in id ${id} with data ${updatedTodo.title}`,
        data: updatedTodo,
    });
});
//patch(update): menambah data secara parsial nanti akan update data di request body aja
app.patch("/todos/:id", (req, res) => {
    const { id } = req.params;
    const updatedTodo = req.body;
    res.send({
        message: `this endpoint will update todo item in id ${id} with data ${updatedTodo.title}`,
        data: updatedTodo,
    });
});
//delete
app.delete("/todos/:id", (req, res) => {
    const { id } = req.params;
    res.send({ message: `this endpoint will delete todo item with id ${id}` });
});
app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
//# sourceMappingURL=app.js.map