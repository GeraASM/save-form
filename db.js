import {Pool} from "pg";

export const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: process.env.PASSWORD_POSTGRESS,
    database: 'contact-form',
    port: 5432,
})