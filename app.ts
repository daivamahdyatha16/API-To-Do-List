import express from "express";
import type { Application } from "express";

const PORT: number = 8000;
const app: Application = express();

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});