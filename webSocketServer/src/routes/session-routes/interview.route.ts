import { Router } from "express";
import { createSession } from "../../controllers/session-controller/create-interview";
import { verifyUserUsingAccessToken } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/zod-schema.middleware";
import { prepSchema } from "../../lib/zod/session-schema";
import { getAllInterview } from "../../controllers/session-controller/get-all-interviews";
import { getInterviewById } from "../../controllers/session-controller/get-interviewById";
import { getInterviewQuestionsById } from "../../controllers/session-controller/get-interviewQuestionById";
import { getInterviewOptions } from "../../controllers/session-controller/get-interview-options";
import { cancelInterview } from "../../controllers/session-controller/cancel-interview";

const interviewRouter = Router()

interviewRouter.post("/create-interview", verifyUserUsingAccessToken ,validateBody(prepSchema), createSession)
interviewRouter.patch("/:interviewId/cancel", verifyUserUsingAccessToken, cancelInterview)

interviewRouter.get('/evaluation/:interviewId', getInterviewById)
interviewRouter.get('/questions/:interviewId', getInterviewQuestionsById)
interviewRouter.get('/options', getInterviewOptions)


export default interviewRouter  