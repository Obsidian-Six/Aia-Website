import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter =
  mongoose.models.Counter || mongoose.model("Counter", counterSchema);

export async function getNextSequence(name, currentMax = 0) {
  const doc = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  if (doc.seq <= currentMax) {
    const bumped = await Counter.findOneAndUpdate(
      { _id: name, seq: { $lte: currentMax } },
      { $set: { seq: currentMax + 1 } },
      { new: true }
    );
    if (bumped) return bumped.seq;
  }

  return doc.seq;
}

export default Counter;
