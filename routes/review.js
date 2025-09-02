const express = require("express");
const router = express.Router({mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { isLoggedIn , isReviewAuthor } = require("../middleware.js"); 


const validateReview = (req, res, next) => {
    let {error} = reviewSchema.validate(req.body);
  
  if (error){
   throw new ExpressError(400, error.details[0].message);
  }else{
    next();
  }
};
const reviewController = require("../controllers/reviews.js");


// Reviews //POST route
router.post("/", isLoggedIn,validateReview,
   wrapAsync(reviewController.createReview));

router.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    res.status(statusCode).render("error", { message: err.message || "Something went wrong!" });
});

//Delete  reviews route
router.delete("/:reviewId", isLoggedIn, isReviewAuthor,  wrapAsync(reviewController.destroyReview));


module.exports = router;