import { catchAsyncErr } from "../middlewares/catchAsyncErr.js";
import ErrorHandler from "../middlewares/error.js";
import { SoftwareApplication } from "../models/softwareApplicationSchema.js";
import { v2 as cloudinary } from "cloudinary";

export const addNewApplication = catchAsyncErr(async (req, resp, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(
      new ErrorHandler("Software application Icon/Svg Required", 400),
    );
  }
  const { svg } = req.files;
  const { name } = req.body;

  if (!name) {
    return next(new ErrorHandler("Software's Name is Required", 400));
  }

  const cloudinaryResponse = await cloudinary.uploader.upload(
    svg.tempFilePath,
    { folder: "PORTFOLIO_SOFTWARE_APPLICATIONS" },
  );
  if (!cloudinaryResponse || cloudinaryResponse.error) {
    console.error(
      "Cloudinary Error:",
      cloudinaryResponse.error || "Unknown Cloudinary Error",
    );
  }

  const sofwareApplication = await SoftwareApplication.create({
    name,
    svg: {
      public_id: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
    },
  });

  resp.status(200).json({
    success: true,
    message: "New Software Application Added!",
    sofwareApplication,
  });
});

export const deleteApplication = catchAsyncErr(async (req, resp, next) => {
  const { id } = req.params;
  const softwareApplication = await SoftwareApplication.findById(id);

  if (!softwareApplication) {
    return next(new ErrorHandler("Software Application Not Found", 404));
  }

  const softwareApplicationSvgId = softwareApplication.svg.public_id;
  await cloudinary.uploader.destroy(softwareApplicationSvgId);
  await softwareApplication.deleteOne();

  resp.status(200).json({
    success: true,
    message: "Software Application Deleted!",
  });
});

export const getAllApplications = catchAsyncErr(async (req, resp, next) => {
  const softwareApplications = await SoftwareApplication.find();

  resp.status(200).json({
    success: true,
    softwareApplications,
  });
});
