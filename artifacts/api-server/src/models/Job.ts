import mongoose, { Schema, Document } from "mongoose";

export interface Violation {
  flaggedPhrase: string;
  ruleViolated: string;
  reason: string;
}

export interface GeneratedCopy {
  productTitle: string;
  productDescription: string;
  metaTags: string[];
  socialCaption: string;
}

export type AgentStatus =
  | "pending"
  | "generating"
  | "auditing"
  | "correcting"
  | "complete"
  | "error";

export interface ProductResult {
  name: string;
  category: string;
  keyFeatures: string;
  targetMarket: string;
  agentStatus: AgentStatus;
  currentAgent: number | null;
  generatedCopy?: GeneratedCopy;
  violations: Violation[];
  correctedCopy: string | null;
  finalCopy: string | null;
  correctionRound: number;
  violationsAfterCorrection: Violation[];
  timestamp: string | null;
  certificateReady: boolean;
  error: string | null;
}

export interface PipelineJob extends Document {
  jobId: string;
  status: "processing" | "complete" | "error";
  products: ProductResult[];
  createdAt: string;
  error: string | null;
}

const ViolationSchema = new Schema({
  flaggedPhrase: { type: String, default: "" },
  ruleViolated: { type: String, default: "" },
  reason: { type: String, default: "" },
}, { _id: false });

const GeneratedCopySchema = new Schema({
  productTitle: { type: String, default: "" },
  productDescription: { type: String, default: "" },
  metaTags: [{ type: String }],
  socialCaption: { type: String, default: "" },
}, { _id: false });

const ProductResultSchema = new Schema({
  name: { type: String, default: "" },
  category: { type: String, default: "" },
  keyFeatures: { type: String, default: "" },
  targetMarket: { type: String, default: "" },
  agentStatus: { type: String, default: "pending" },
  currentAgent: { type: Number, default: null },
  generatedCopy: { type: GeneratedCopySchema, default: null },
  violations: [ViolationSchema],
  correctedCopy: { type: String, default: null },
  finalCopy: { type: String, default: null },
  correctionRound: { type: Number, default: 0 },
  violationsAfterCorrection: [ViolationSchema],
  timestamp: { type: String, default: null },
  certificateReady: { type: Boolean, default: false },
  error: { type: String, default: null },
}, { _id: false });

const PipelineJobSchema = new Schema({
  jobId: { type: String, required: true, unique: true },
  status: { type: String, default: "processing" },
  products: [ProductResultSchema],
  createdAt: { type: String, default: () => new Date().toISOString() },
  error: { type: String, default: null },
});

export const JobModel = mongoose.model<PipelineJob>("PipelineJob", PipelineJobSchema);
