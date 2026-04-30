import mongoose from "mongoose";

export const DB_Connection = async () => {
    return await mongoose.connect(process.env.DB_CONNECTION)
        .then(() => console.log("DB Connected Successfully"))
        .catch((err) => console.log("Failed To Connect:", err.message));
};
