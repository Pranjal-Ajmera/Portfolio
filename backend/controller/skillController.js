import { catchAsyncErr } from "../middlewares/catchAsyncErr.js";
import ErrorHandler from "../middlewares/error.js";
import { Skill } from "../models/skillSchema.js";
import { v2 as cloudinary } from "cloudinary";

export const addNewSkill = catchAsyncErr(async (req, resp, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Skill Svg Required", 400));
  }
  const { svg } = req.files;
  const { title, proficiency } = req.body;

  if (!title || !proficiency) {
    return next(new ErrorHandler("Please Fill Full Form!", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(
    svg.tempFilePath,
    { folder: "PORTFOLIO_SKILLS_SVGS" },
  );
  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary Error",
    );
  }

  const skill = await Skill.create({
    title,
    proficiency,
    svg: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  resp.status(200).json({
    success: true,
    message: "New Skill Added",
    skill
  })
});

export const deleteSkill = catchAsyncErr(async (req, resp, next) => {
  const {id} = req.params
      const skill = await Skill.findById(id)
  
      if(!skill){
          return next(new ErrorHandler("Skill Not Found", 404))
      }
  
      const skillSvgId = skill.svg.public_id;
      await cloudinary.uploader.destroy(skillSvgId);
      await skill.deleteOne();
  
      resp.status(200).json({
          success: true,
          message: "Skill Deleted!"
      })
  
});

export const updateSkill = catchAsyncErr(async (req, resp, next) => {
  const {id} = req.params
      let skill = await Skill.findById(id)
  
      if(!skill){
          return next(new ErrorHandler("Skill Not Found", 404))
      }

    const {proficiency} = req.body
    skill = await Skill.findByIdAndUpdate( id, {proficiency}, {
      new: true,
      runvalidators: true,
      useFindAndModify: false
    });
  
    resp.status(200).json({
      success: true,
      message: "Skill Updated",
      skill
    })
});

export const getAllSkills = catchAsyncErr(async (req, resp, next) => {
    const skills = await Skill.find()

  resp.status(200).json({
    success: true,
    skills
  })
});
