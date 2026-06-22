//file ini untuk mengambil variabel dari .env

const APP_NAME = process.env.APP_NAME || "API To Do List"; // nama aplikasi
const PORT = process.env.PORT || 8000; // port server

export { APP_NAME, PORT }; // export semua variabel