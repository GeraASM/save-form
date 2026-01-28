import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
const app = express();

const PORT = process.env.PORT ?? 5000;
const ORIGINS = ["http://localhost:5173"];

// Middlewares
app.use(express.json());
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            if (ORIGINS.includes(origin)) return callback(null, true);
            return callback(new Error("Origin invalid!"))
        }
    })
)

app.get("/", (_req, res) => {
    res.sendStatus(200);
})

app.get("/health", async (_req, res) => {
    try {
        await pool.query("SELECT NOW()");
        res.status(200).json({status: "ok", db: "connected"});
    } catch {
        res.status(404).json({message: "Error state"})
    }
})

app.get("/users", async(_req, res) => {
    const {rows} = await pool.query(`SELECT * FROM "form"`);
    if (rows.length > 0) {
        res.status(200).json(rows);
    } else {
        res.status(400).json({message: "Not found users"})
    }
})

app.post("/form", async (req, res) => {
    const {firstName, lastName, email, queryType, message, consent} = req.body;
    const verifyIfUserExistSQL = `
        SELECT * FROM "form" WHERE email = $1 OR firstname = $2
    `
    const {rows} = await pool.query(verifyIfUserExistSQL, [email, firstName]);
    if (rows.length > 0) {
        return res.status(400).json({message: "User already exists"})
    }
    const sql = `
        INSERT INTO "form" (firstname, lastname, email, querytype, message, consent)
            VALUES ($1, $2, $3, $4, $5, $6)
    `
    try {
        await pool.query(sql, [firstName, lastName, email, queryType, message, consent]);
        res.status(201).json({message: "Save!"})
    } catch {
        res.status(404).json({message: "Error save database!"})
    }
})

app.put("/form", async (req, res) => {
    const {email} = req.query;
    const {firstName, lastName, queryType, message, consent} = req.body;
    const sql = `UPDATE "form" SET firstname = $1, lastname = $2, querytype = $3, message = $4, consent = $5 WHERE email = $6`;
    try {
        await pool.query(sql, [firstName, lastName, queryType, message, consent, email]);
        res.status(200).json({message: "Update user successfully"});
    } catch(error) {
        console.error(error);
        res.status(400).json({messge: "Cannot update user"})
    }

})

app.listen(PORT, () => {
    console.log(`Run server http://localhost:${PORT}`);
})

