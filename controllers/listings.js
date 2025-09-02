const Listing = require("../models/listing");



module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
  }

  module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
}

module.exports.showListing = async (req, res) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id)
      .populate("owner")
      .populate({
        path: "reviews",
        populate: {
          path: "author"
        }
      });

    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }

    res.render("listings/show", { listing, currUser: req.user }); // ✅ currUser pass kiya
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong while fetching the listing");
    res.redirect("/listings");
  }
};


module.exports.createListing = async (req, res, next) => {
    let url = req.file.path;
    let filename = req.file.filename;

    // console.log(url,"..",filename);
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    await newListing.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");

  };

  module.exports.renderEditForm = async (req, res) => {
      let { id } = req.params;
      const listing = await Listing.findById(id.trim());
      if (!listing) {
        req.flash("error", "Listing you requested for dose not exits!");
        return res.redirect("/listings");
      }
      res.render("listings/edit.ejs", { listing });
    };

   module.exports.updateListing = async (req, res) => {
       let { id } = req.params;
       let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
       if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
       }
       req.flash("success", "Listing Updated!");
       res.redirect(`/listings/${id}`);
     };

    module.exports.destroyListing = async (req, res) => {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
        req.flash("success", "Listing Is Deleted!");
        res.redirect("/listings");
      };