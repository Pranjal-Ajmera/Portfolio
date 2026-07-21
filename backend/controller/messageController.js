import {catchAsyncErr} from "../middlewares/catchAsyncErr.js";
import ErrorHandler from "../middlewares/error.js";
import { Message } from "../models/messageSchema.js";

export const sendMessage = catchAsyncErr(async (req, resp, next)=>{
    const {senderName, subject, message} = req.body;
    if(!senderName || !subject || !message){
        return next(new ErrorHandler("Please Enter All Details" , 400));
    }

    const data = await Message.create({senderName, subject, message});
    resp.status(200).json({
        message:"Message Sent Successfully",
        success: true,
        data
    })
})

export const getAllMessages = catchAsyncErr(async(req, resp, next)=>{
    const messages = await Message.find();
    resp.status(200).json({
        success: true,
        messages
    })
})

export const deleteMessage = catchAsyncErr(async(req, resp, next)=>{
    const { id } = req.params;
    const message = await Message.findById(id);
    if(!message){
        return next(new ErrorHandler("Message Already Deleted!", 400)); 
    }

    await message.deleteOne();
    resp.status(200).json({
        success: true,
        message: "Message Deleted Successfully"
    })

})