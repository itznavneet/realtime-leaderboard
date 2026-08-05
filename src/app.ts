import express from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use("/api", routes);


app.use(notFound);
app.use(errorHandler);
export default app;