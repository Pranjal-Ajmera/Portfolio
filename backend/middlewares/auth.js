import { User } from "../models/userSchema.js";
import {catchAsyncErr} from "./catchAsyncErr.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

export const isAuthenticated = catchAsyncErr(async(req, resp, next)=>{
    const {token} = req.cookies

    if(!token){
        return next(new ErrorHandler("User Not Authenticated", 400))
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = await User.findById(decoded.id);
    next()
})

