import mongoose from 'mongoose';

const MeetingSchema = new mongoose.Schema(
  {
    meetingId: { type: String, unique: true, index: true },
    summary: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('Meeting', MeetingSchema);

