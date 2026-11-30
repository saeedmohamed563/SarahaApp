import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"])
import mongoose from "mongoose"
import { DB_URI_ONLINE } from "../../config/config.service.js"

export const checkConnectionDB = async () => {
    try {
        await mongoose.connect(DB_URI_ONLINE)
        console.log("DB connected successfully")
    } catch (error) {
        const detail = error instanceof Error ? error.message : String(error)
        const safeDetail = detail.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "[connection string redacted]")

        console.error(`DB connection failed: ${safeDetail}`)
        throw new Error(`DB connection failed: ${safeDetail}`)
    }
}