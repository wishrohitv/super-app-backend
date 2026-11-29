import mongoose, { Schema } from "mongoose";

const medalSchema = new Schema({}, { timestamps: true });

export const Medal = mongoose.model("Medal", medalSchema);
