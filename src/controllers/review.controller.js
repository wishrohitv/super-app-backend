import { Review } from "../models/review.model.js";
import { ReviewHistory } from "../models/reviewhistory.model.js";
import { ReviewVote } from "../models/reviewvotes.model.js";
import {
  NotFoundError,
  RequestTimeoutError,
  InternalServerError,
  ConflictError,
  BadRequestError,
} from "../utils/AppErrors.js";
import { SuccessResponse } from "../utils/AppResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import { deleteFile, uploadFile } from "../services/cloudinary.js";
import { upload } from "../middlewares/multer.middleware.js";

const createReview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { productId } = req.params;
  const { text, rating } = req.body;
  const reviewFiles = req.files;

  const existingReview = await Review.findOne({
    userId: userId,
    productId: productId,
  });

  if (existingReview) {
    throw new ConflictError("Review already exists for this product");
  }
  let storeFileMetadata;

  if (reviewFiles?.length > 0) {
    const results = await Promise.allSettled(
      reviewFiles.map((file) => uploadFile(file.path))
    );

    const successfullUploads = results
      .filter((r) => r.status === "fulfilled")
      .map((r) => r.value);

    const hasFailure = results.some((r) => r.status === "rejected");

    if (hasFailure) {
      // Cleanup uploaded files from Cloudinary
      await Promise.all(
        successfullUploads.map((file) => deleteFile(file.public_id))
      );

      throw new InternalServerError(
        "Failed to upload all review files, please try again"
      );
    }

    storeFileMetadata = successfullUploads.map((file) => {
      return {
        // The main, direct link to the asset
        public_url: file.secure_url,
        // The Metadata stores the "facts" about the file
        metadata: {
          public_id: file.public_id,
          resource_type: file.resource_type,
          format: file.format,
          bytes: file.bytes,
          width: file.width,
          height: file.height,
        },
      };
    });
  }

  const review = await Review.create({
    userId,
    productId,
    text,
    rating,
    uploadedfile: storeFileMetadata ?? [],
  });

  if (!review) {
    throw new InternalServerError("Failed to create review");
  }
  res
    .status(201)
    .json(new SuccessResponse(201, review, "Review created successfully"));
});
const updateReview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { reviewId } = req.params;
  const { text, rating } = req.body;

  if (!text && !rating) {
    throw new BadRequestError(
      "At least one of text or rating must be provided for update"
    );
  }

  const review = await Review.findOne({
    _id: reviewId,
    userId,
  });

  if (!review) {
    throw new NotFoundError("Review not found");
  }
  let reviewText = text ?? review.text;
  let reviewRating = rating ?? review.rating;

  const updatedReview = await Review.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(reviewId),
      userId: new mongoose.Types.ObjectId(userId),
    },
    {
      text: reviewText,
      rating: reviewRating,
    },
    {
      returnDocument: "after",
    }
  );

  if (!updatedReview) {
    throw new InternalServerError("Failed to update review");
  }

  const reviewHistoryEntry = await ReviewHistory.create({
    reviewId,
    text: reviewText,
    rating: reviewRating,
  });

  if (!reviewHistoryEntry) {
    const rolledBackReview = await Review.findOneAndUpdate(
      {
        _id: reviewId,
        userId: userId,
      },
      {
        text: review.text,
        rating: review.rating,
      },
      {
        returnDocument: "after",
      }
    );
    throw new InternalServerError("Failed to create review history entry");
  }

  res
    .status(200)
    .json(
      new SuccessResponse(200, updatedReview, "Review updated successfully")
    );
});
const getAllReviews = asyncHandler(async (req, res) => {});


const getReviewById = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { reviewId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new BadRequestError("Invalid review ID");
  }

  const review = await Review.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(reviewId),
      },
    },
    {
      $lookup: {
        from: "reviewVotes",
        localField: "_id",
        foreignField: "reviewId",
        as: "votes",
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $addFields: {
        user: "$user",
        upvote: {
          $cond: {
            if: {
              $in: [userId, "$votes.userId"],
            },
            then: true,
            else: false,
          },
        },
        downvote: {
          $cond: {
            if: {
              $in: [userId, "$votes.userId"],
            },
            then: true,
            else: false,
          },
        },
        upvoteCount: {
          $size: {
            $filter: {
              input: "$votes",
              as: "vote",
              cond: { $eq: ["$vote.vote", 1] },
            },
          },
        },

        downvoteCount: {
          $size: {
            $filter: {
              input: "$votes",
              as: "vote",
              cond: { $eq: ["$vote.vote", -1] },
            },
          },
        },
      },
    },
    {
      $project: {
        "user.password": 0,
        "user.email": 0,
        "user.provider": 0,
        "user.avatar.public_id": 0,
        "user.__v": 0,
        __v: 0,
      },
    },
    {
      $unwind: "$user",
    },
  ]);
  if (!review) {
    throw new NotFoundError("Review not found");
  }

  res
    .status(200)
    .json(new SuccessResponse(200, review, "Review retrieved successfully"));
});

const reviewVote = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { reviewId } = req.params;
  const { voteType } = req.query; // 'upvote' or 'downvote'

  if (!["upvote", "downvote"].includes(voteType)) {
    throw new BadRequestError("Invalid vote type");
  }

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new NotFoundError("Review not found");
  }

  const existingVote = await ReviewVote.findOne({
    userId,
    reviewId,
  });

  let newVote;
  let statusCode;
  let message;
  if (existingVote) {
    // Check if user has already casted the vote and trying againg then remove the row
    if (existingVote.vote === 1 && voteType === "upvote") {
      await existingVote.deleteOne();
      statusCode = 200;
      message = "Upvote removed successfully";
    }

    // Check if user has already casted the vote and trying againg then remove the row
    else if (existingVote.vote === -1 && voteType === "downvote") {
      await existingVote.deleteOne();
      statusCode = 200;
      message = "Downvote removed successfully";
    } else {
      // Create new vote
      existingVote.vote = voteType === "upvote" ? 1 : -1;
      newVote = await existingVote.save();
      statusCode = 201;
      message =
        voteType === "upvote"
          ? "Review upvote recorded successfully"
          : "Review downvote recorded successfully";
    }
  } else {
    // Create new vote
    newVote = await ReviewVote.create({
      reviewId,
      userId,
      vote: voteType === "upvote" ? 1 : -1,
    });
    statusCode = 201;
    message =
      voteType === "upvote"
        ? "Review upvote recorded successfully"
        : "Review downvote recorded successfully";
  }

  const vote = {
    upvote: newVote?.vote === 1 ? true : false,
    downvote: newVote?.vote === -1 ? true : false,
  };
  res.status(statusCode).json(new SuccessResponse(statusCode, vote, message));
});

const deleteReview = asyncHandler(async (req, res) => {});

export {
  createReview,
  getAllReviews,
  getReviewById,
  updateReview,
  deleteReview,
  reviewVote,
};
