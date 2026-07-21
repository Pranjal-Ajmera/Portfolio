import { catchAsyncErr } from "../middlewares/catchAsyncErr.js";
import { Timeline } from "../models/timelineSchema.js";
import ErrorHandler from "../middlewares/error.js"

export const postTimeline = catchAsyncErr(async (req, resp, next) => {
  const { title, description, from, to } = req.body;

  const newTimeline = await Timeline.create({
    title,
    description,
    timeline: { from, to },
  });

  resp.status(200).json({
    success: true,
    message: "Timeline Added",
    newTimeline
  });
});

export const deleteTimeline = catchAsyncErr(async (req, resp, next) => {
  const {id} = req.params

  const timeline = await Timeline.findById(id)

  if(!timeline){
    return next(new ErrorHandler("Timeline not found" , 400))
  }

  await timeline.deleteOne()

  resp.status(200).json({
    success: true,
    message:  "Timeline Deleted!"
  })
});

export const getAllTimelines = catchAsyncErr(async (req, resp, next) => {
  const timeline = await Timeline.find()

  resp.status(200).json({
    success: true,
    timeline 
  })
});


