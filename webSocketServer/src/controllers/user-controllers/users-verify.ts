import { Request, Response } from "express";
import { asyncHandler } from "../../helpers/asyncHandler";
import { ApiError } from "../../helpers/ApiError";
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { ResendEmail } from "../../lib/resend";
import { ApiResponse } from "../../helpers/ApiResponse";
import { prisma } from "../../lib/prisma";
import { TokenPayload } from "../../interfaces/jwt.interface";
import { generateAccessToken, generateRefreshToken } from "../../utils/jwtAuth";





const sendOtpToEmail = asyncHandler(async (req: Request, res: Response) => {

    // Get token from cookies
    const token = req.cookies.accessToken;

    if (!token) {
        throw new ApiError(401, "Access token not found. Please login again");
    }

    // Verify token
    const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET!
    ) as TokenPayload;

    const email = decoded.email;

    // OTP configuration
    const otpLimit = 60 * 1000; // 60 seconds
    const currentTime = new Date();

    // Generate OTP
    const otp = String(crypto.randomInt(10000, 100000));

    // Atomically check cooldown and update OTP
    const saveOtp = await prisma.user.updateMany({
        where: {
            id: decoded.id,
            OR: [
                { otpLastSentAt: null },
                {
                    otpLastSentAt: {
                        lte: new Date(currentTime.getTime() - otpLimit)
                    }
                }
            ]
        },
        data: {
            userOtp: otp,
            otpExpires: new Date(currentTime.getTime() + 5 * 60 * 1000),
            otpLastSentAt: currentTime
        }
    });

    // Check whether the update succeeded
    if (saveOtp.count === 0) {
        throw new ApiError(
            429,
            "Please wait 60 seconds before requesting another OTP"
        );
    }

    // Send OTP through Resend
    await ResendEmail(email, otp);

    return res.status(200).json(
        new ApiResponse(
            200,
            { email },
            "OTP sent successfully"
        )
    );

});


const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const { otp } = req.body
    const token = req.cookies.accessToken

    if (!otp) {
        throw new ApiError(400, "please enter your otp")
        
    }

    if (!token) {
        throw new ApiError(404, "access token not found please login again")

    }
    //decode the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload
    //get the email from cookie
    const email = decoded.email

    const user = await prisma.user.findUnique({
        where: { email: email }
    })

    if (!user) {
        throw new ApiError(400, "user not found")

    }
    if (user.isVerified) {
        throw new ApiError(400, "user already verified")        
    }

    const checkUserOtpExpirey = user.otpExpires
    if (new Date(Date.now()) > checkUserOtpExpirey!) throw new ApiError(400, "otp expires please generate new")

    if (user.userOtp !== otp) throw new ApiError(400, "invalid otp")

    
    //check if user already verified 

    
   const verifiedEmail = await prisma.user.update({
        where: {email: email},
        data: {
            isVerified: true,
            userOtp: "",
            otpExpires: null
        }
    })


    
     const accessToken=  generateAccessToken({
        id: verifiedEmail.id,
        email: verifiedEmail.email,
        isVerified: verifiedEmail.isVerified
    })

  const refreshToken =  generateRefreshToken({
        id: verifiedEmail.id,
        
    })


 const addRefreshToken =    await prisma.user.update({
      where: {id: user.id},
      data: {refreshToken: refreshToken}
    })

    if (!addRefreshToken) {
        throw new ApiError(400, "cannot add refresh token to database please login again")
        
    }
   

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: 30 * 60 * 1000
    })
       res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(200).json(
        new ApiResponse(200, {
            isVerified: verifiedEmail.isVerified
            
        }, "user email verified successfully")
    )






})

export {
    sendOtpToEmail,
    verifyEmail
}

