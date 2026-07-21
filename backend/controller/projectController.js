import { catchAsyncErr } from "../middlewares/catchAsyncErr.js";
import ErrorHandler from "../middlewares/error.js";
import { Project } from "../models/projectSchema.js";
import { v2 as cloudinary } from "cloudinary";

export const addNewProject = catchAsyncErr(async (req, resp, next) => {
  if (!req.files || Object.keys(req.files).length == 0) {
    return next(new ErrorHandler("Project Banner is Required", 400));
  }
  const { projectBanner } = req.files;
  const {
    title,
    description,
    gitRepoLink,
    projectLink,
    technologies,
    stack,
    deployed,
  } = req.body;

  if (
    !title ||
    !description ||
    !gitRepoLink ||
    !projectLink ||
    !technologies ||
    !stack ||
    !deployed
  ) {
    return next(new ErrorHandler("Please provide All Details!", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(
    projectBanner.tempFilePath,
    { folder: "PORTFOLIO_PROJECT_IMAGES" },
  );
  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary Error",
    );
    return next(
      new ErrorHandler("Failed to upload ProjectBanner to Cloudinary!", 500),
    );
  }

  const project = await Project.create({
    title,
    description,  
    gitRepoLink,
    projectLink,
    technologies,
    stack,
    deployed,
    projectBanner: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  resp.status(201).json({
    success: true,
    message: "New Project Added",
    project,
  });
});

export const updateProject = catchAsyncErr(async (req, resp, next) => {
  const newProjectData = {
    title: req.body.title,
    description: req.body.description,
    gitRepoLink: req.body.gitRepoLink,
    projectLink: req.body.projectLink,
    technologies: req.body.technologies,
    stack: req.body.stack,
    deployed: req.body.deployed,
  };

  if (req.files || req.files.projectBanner) {
    const projectBanner = req.files.projectBanner;
    const project = await Project.findById(req.params.id);
    const projectBannerId = project.projectBanner.public_id;
    await cloudinary.uploader.destroy(projectBannerId);

    const cloudinaryResponse = await cloudinary.uploader.upload(
      projectBanner.tempFilePath,
      { folder: "PORTFOLIO_PROJECT_IMAGES" },
    );
    newProjectData.projectBanner = {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    };
  }
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    newProjectData,
    {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    },
  );
  resp.status(200).json({
    success: true,
    message: "Project Updated!",
    project,
  });
});

export const deleteProject = catchAsyncErr(async (req, resp, next) => {
    const {id} = req.params
    const project = await Project.findById(id)
    if(!project){
        return next(new ErrorHandler("Project Not Found!", 404))
    }

    await project.deleteOne()
    resp.status(200).json({
        success: true,
        message: "Project Deleted"
    })
});
export const getAllProjects = catchAsyncErr(async (req, resp, next) => {
    const projects = await Project.find()
    resp.status(200).json({
        success: true,
        projects
    })
});

export const getSingleProject = catchAsyncErr(async (req, resp, next) => {
    const {id} = req.params
    const project = await Project.findById(id)
    if(!project){
        return next(new ErrorHandler("Project Not Found!", 404))
    }
    resp.status(200).json({
        success: true,
        project
    })
});
