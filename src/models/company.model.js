import mongoose, { Schema } from "mongoose";

const companySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    index: true,
  },
  description: {
    type: String,
  },
  address: {
    type: String,
  },
  email: {
    type: String,
  },
  logo: {
    publicId: String,
    secureUrl: String,
  },
  website: {
    type: String,
  },
});

export const Company = mongoose.model("Company", companySchema);
