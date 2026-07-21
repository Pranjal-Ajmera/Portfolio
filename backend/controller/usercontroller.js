import {catchAsyncErr} from "../middlewares/catchAsyncErr.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/userSchema.js";
import {v2 as cloudinary} from "cloudinary"
import { generateToken } from "../utils/jwtToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto"

export const register = catchAsyncErr(async (req, resp, next)=>{
    if(!req.files || Object.keys(req.files).length === 0){
        return next(new ErrorHandler("Avatar And Resume Are Required", 400))
    }
    const {avatar, resume} = req.files;

    const cloudinaryResponseForAvatar = await cloudinary.uploader.upload(
        avatar.tempFilePath, 
        {folder: "AVATARS"}
    );
    if(!cloudinaryResponseForAvatar || cloudinaryResponseForAvatar.error){
        console.error("Cloudinary Error:", cloudinaryResponseForAvatar.error || "Unknown Cloudinary Error")
    }

    const cloudinaryResponseForResume = await cloudinary.uploader.upload(
        resume.tempFilePath, 
        {folder: "MY_RESUME"}
    );
    if(!cloudinaryResponseForResume || cloudinaryResponseForResume.error){
        console.error("Cloudinary Error:", cloudinaryResponseForResume.error || "Unknown Cloudinary Error")
    }

    const {   
        fullName,
        email,
        phone,
        aboutMe,
        password,
        portfolioURL,
        githubURL,
        linkedInURL
    } = req.body;

    const user = await User.create({
        fullName,
        email,
        phone,
        aboutMe,
        password,
        portfolioURL,
        githubURL,
        linkedInURL,
        avatar:{
            public_id: cloudinaryResponseForAvatar.public_id,
            url: cloudinaryResponseForAvatar.secure_url
        },
        resume:{
            public_id: cloudinaryResponseForResume.public_id,
            url: cloudinaryResponseForResume.secure_url
        }
    });

    generateToken(user, "User Registered Successfully", 201, resp);
})

export const login = catchAsyncErr(async(req, resp, next)=>{
    const {email, password} = req.body;
    if(!email || !password){
        return next(new ErrorHandler("Email and Password are required", 400))
    }
    const user = await User.findOne({email}).select("+password")
    console.log(user);

    if(!user){
        return next(new ErrorHandler("Invalid Email or Password"))
    }

    const isPasswordMatched = await user.comparePassword(password)
    console.log(isPasswordMatched)
    if(!isPasswordMatched){
        return next(new ErrorHandler("Invalid Email or Password"))
    }
    generateToken(user, "Logged In Successfully", 200, resp)
})

export const logout = catchAsyncErr(async(req, resp, next)=>{
    resp.status(200).cookie("token", "", {
        expires: new Date(Date.now()),
        httpOnly: true
    }).json({
        success: true,
        message: "Logged Out"
    })
})

export const getUser = catchAsyncErr(async(req, resp, next)=>{
    const user = await User.findById(req.user.id);
    resp.status(200).json({
        success: true,
        user
    })
})

export const updateProfile = catchAsyncErr(async(req, resp, next)=>{

    console.log(req.body);
    console.log(req.files);
    
    const newUserdata = {
        fullName : req.body.fullName,
        email: req.body.email,
        phone: req.body.phone,
        aboutMe: req.body.aboutMe,
        portfolioURL: req.body.portfolioURL,
        githubURL: req.body.githubURL,
        linkedInURL : req.body.linkedInURL,
    }
    if(req.files && req.files.avatar){
        const avatar = req.files.avatar;
        const user = await User.findById(req.user.id);
        const profileImageId = user.avatar.public_id;
        await cloudinary.uploader.destroy(profileImageId);

        const cloudinaryResponse = await cloudinary.uploader.upload(
        avatar.tempFilePath, 
        {folder: "AVATARS"}
    )
    newUserdata.avatar = {
        public_id : cloudinaryResponse.public_id,
        url : cloudinaryResponse.secure_url
    };
    }

    if(req.files && req.files.resume){
        const resume = req.files.resume;
        const user = await User.findById(req.user.id);
        const resumeId = user.resume.public_id;
        await cloudinary.uploader.destroy(resumeId);

        const cloudinaryResponse = await cloudinary.uploader.upload(
        resume.tempFilePath, 
        {folder: "MY_RESUME"}
    )
    newUserdata.resume = {
        public_id : cloudinaryResponse.public_id,
        url : cloudinaryResponse.secure_url
    }
    }

    const user = await User.findByIdAndUpdate(req.user.id, newUserdata, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    })

    resp.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user
    })
})

export const updatePassword = catchAsyncErr(async(req, resp, next)=>{
    const {currentPassword, newPassword, confirmNewPassword} = req.body
    if(!currentPassword || !newPassword || !confirmNewPassword){
        return next(new ErrorHandler("Please fill all fields", 400))
    }

    const user = await User.findById(req.user.id).select("+password")

    const isPasswordMatched = await user.comparePassword(currentPassword);

    if(!isPasswordMatched){
        return next(new ErrorHandler("Incorrect Current Password", 400))
    }

    if(newPassword != confirmNewPassword){
        return next(new ErrorHandler("New Password and Confirm New Password do not match", 400))
    }

    user.password = newPassword;
    await user.save()

    resp.status(200).json({
        success: true,
        message: "Password Updated!"
    })
}) 

export const getUserForPortfolio = catchAsyncErr(async(req, resp, next)=>{
    const id = "6a551853ff150823f042eaeb"
    const user = await User.findById(id)
    resp.status(200).json({
        success: true,
        user
    })
})

export const forgotpassword = catchAsyncErr(async(req, resp, next)=>{
    const user = await User.findOne({email: req.body.email})
    if(!user){
        return next(new ErrorHandler("User not found", 404))
    }

    const resetToken = user.getResetPasswordToken()
    await user.save({validateBeforeSave: false})
    const resetPassordUrl = `${process.env.DASHBOARD_URL}/password/reset/${resetToken}`;
    const message = `Your Reset Password Token Is - \n \n ${resetPassordUrl} \n \n If you have not requested it , Please Ignore`

    try {
        await sendEmail({
            email: user.email,
            subject: "Personal Portfolio Dashboard Recovery Password",
            message
        })
        resp.status(200).json({
            success: true,
            message: `Email sent to ${user.email} Successfully`
        })
    } catch (error) {
        user.resetPasswordExpire = undefined
        user.resetPasswordToken = undefined
        await user.save()
        return next(new ErrorHandler(error.message, 500))}
})

export const resetPassword = catchAsyncErr(async(req, resp, next)=>{

    const {token} = req.params

    const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: {$gt: Date.now()}
    })

    if(!user){
        return next(new ErrorHandler("Reset Password Token Is Invalid Or Has Been Expired",400))
    }

    if(req.body.password !== req.body.confirmPassword){
     return next(new ErrorHandler("Password ans confirm password do not match",400))
    }

    user.password = req.body.password
    user.resetPasswordExpire = undefined
    user.resetPasswordToken = undefined
    await user.save()
    generateToken(user, "Reset Password Successfully", 200, resp)
})

