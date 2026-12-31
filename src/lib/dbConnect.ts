import mongoose from "mongoose";
export default async function dbConnect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing database configuration");
  await mongoose.connect(uri);
}
