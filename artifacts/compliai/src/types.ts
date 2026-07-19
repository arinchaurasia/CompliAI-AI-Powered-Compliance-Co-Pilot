// Shared frontend types — kept in sync with lib/api-client-react/src/generated/api.schemas.ts
// All nullable optional fields match Orval's generated output from the OpenAPI spec.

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
  /** @nullable */
  currentAgent?: number | null;
  generatedCopy?: GeneratedCopy;
  violations: Violation[];
  /** @nullable */
  correctedCopy?: string | null;
  /** @nullable */
  finalCopy?: string | null;
  correctionRound: number;
  violationsAfterCorrection: Violation[];
  /** @nullable */
  timestamp?: string | null;
  certificateReady: boolean;
  /** @nullable */
  error?: string | null;
}

export interface PipelineJob {
  jobId: string;
  status: "processing" | "complete" | "error";
  products: ProductResult[];
  createdAt: string;
  /** @nullable */
  error?: string | null;
}
