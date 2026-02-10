import { NextResponse } from "next/server";

export type PipelineMutationFunc = (response: NextResponse) => void;
export type PipelineMiddlewareFunc = (
  req: Request,
  executionChain: Array<PipelineMutationFunc>
) => Promise<void>;