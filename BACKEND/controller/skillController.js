import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Skill } from "../models/skillSchema.js";
import { v2 as cloudinary } from "cloudinary";

export const addSkill = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Skills svg Required!", 400));
  }
  const { svg } = req.files;
  const { title, proficiencyLevel } = req.body;
  if (!title || !proficiencyLevel) {
    return next(new ErrorHandler("Please Fill full form", 400));
  }
  const cloudinaryResponseForSvg = await cloudinary.uploader.upload(
    svg.tempFilePath,
    {
      folder: "Portfolio_Skill_SVGS",
    }
  );
  if (!cloudinaryResponseForSvg || cloudinaryResponseForSvg.error) {
    console.error(
      "Cloudinary Error",
      cloudinaryResponseForSvg.error || "Unknown cloudinary Error"
    );
  }
  const skill = await Skill.create({
    title,
    proficiencyLevel,
    svg: {
      public_id: cloudinaryResponseForSvg.public_id,
      url: cloudinaryResponseForSvg.secure_url,
    },
  });

  res.status(201).json({
    success: true,
    message: "Skill Added Successfully",
    skill,
  });
});
export const deleteSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const skills = await Skill.findById(id);
  if (!skills) {
    return next(new ErrorHandler("skills Not Found", 404));
  }
  await cloudinary.uploader.destroy(skills.svg.public_id);
  await skills.deleteOne();
  res.status(200).json({
    success: true,
    message: "skills Deleted Successfully",
  });
});
export const updateSkill = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  let skills = await Skill.findById(id);
  if (!skills) {
    return next(new ErrorHandler("skills Not Found", 404));
  }
  const { proficiencyLevel } = req.body;
  skills = await Skill.findByIdAndUpdate(
    id,
    {
      proficiencyLevel,
    },
    { new: true, runValidators: true, useFindAndModify: false }
  );
  res.status(200).json({
    success: true,
    message: "skills Updated Successfully",
    skills,
  });
});
export const getAllSkills = catchAsyncErrors(async (req, res, next) => {
  const skills = await Skill.find().sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    skills,
  });
});
