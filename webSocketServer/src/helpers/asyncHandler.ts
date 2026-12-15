import { NextFunction, Request, Response } from "express"

const asyncHandler = (fn: Function) => async (req: Request, res: Response, next: NextFunction) => {
    try {
        await fn(req, res, next)
    } catch (error) {
        const err = error as { statusCode?: number; message?: string }
        const statusCode =
            Number.isInteger(err.statusCode) && err.statusCode! >= 400 && err.statusCode! <= 599
                ? err.statusCode!
                : 500

        res.status(statusCode).json({
            success: false,
            message: err.message || "An error occurred"
        })
    }
}

export {asyncHandler}