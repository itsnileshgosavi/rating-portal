import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import authRouter from "./routes/auth/auth.routes";
import adminRouter from "./routes/admin/admin.routes";
import userRouter from "./routes/user/user.routes";
import storeOwnerRouter from "./routes/store-owner/store-owner.routes";

const app = express();

app.use(cors());
app.use(express.json());

export interface CustomRequest extends express.Request {
  user?: {
    id: number;
    email: string;
    role: "ADMIN" | "USER" | "STORE_OWNER";
    name: string;
  };
}
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/store-owner", storeOwnerRouter);

// Serve built frontend assets
app.use(express.static(path.resolve("frontend/dist")));

// Catching all routes to serve frontend index.html for SPA routing
app.get("/*splat", (req, res) => {
  res.sendFile(path.resolve("frontend/dist/index.html"));
});

const server = app.listen(3000, () =>
  console.log(`🚀 Server ready at: http://localhost:3000`),
);
