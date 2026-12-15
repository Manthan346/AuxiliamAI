import { Response } from "express";
import { asyncHandler } from "../../helpers/asyncHandler";
import { ApiError } from "../../helpers/ApiError";
import { ApiResponse } from "../../helpers/ApiResponse";
import { authRequest } from "../../interfaces/auth.interface";
import { prisma } from "../../lib/prisma";

const cancelInterview = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = req.user?.id;
  const interviewIdParam = req.params.interviewId;
  const interviewId =
    typeof interviewIdParam === "string" ? interviewIdParam : undefined;

  if (!userId) {
    throw new ApiError(401, "unauthorized");
  }
  if (!interviewId) {
    throw new ApiError(400, "interview id is required");
  }

  const result = await prisma.interview.updateMany({
    where: {
      id: interviewId,
      userId,
      isCompleted: false,
    },
    data: {
      isCancelled: true,
    },
  });

  if (result.count === 0) {
    const interview = await prisma.interview.findFirst({
      where: { id: interviewId, userId },
      select: { isCompleted: true },
    });

    if (!interview) {
      throw new ApiError(404, "interview not found");
    }

    throw new ApiError(409, "completed interviews cannot be cancelled");
  }

  return res.status(200).json(
    new ApiResponse(200, { interviewId }, "interview cancelled successfully")
  );
});

export { cancelInterview };
