import dotenv from "dotenv";
import express from "express";
import path from "path";
import router from "./routes/userRoutes.js";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();

app.use(express.json());

app.use("/", router);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));

// fichiers statiques (css, js, images)
app.use(express.static(path.join(__dirname, "../public")));


// pour les routes innexistantes
app.use((req, res) => {
  res.status(404).render("./pages/404");
});