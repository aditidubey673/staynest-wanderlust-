const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require('../models/listing');
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema}=require("../schema.js");

const validateListing=(req,res,next)=>{
   let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(',');
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }    
}

// Index Route (Show All Listings)
router.get('/', wrapAsync(async (req, res) => {
    const listings = await Listing.find({});
    res.render('listings/index.ejs', { listings });
}));

//Creat Route
router.post('/',
    validateListing,
    wrapAsync(async (req, res) => {
        if (!req.body.listing.image?.url) {
            req.body.listing.image = undefined;
        }
        let newlisting = new Listing(req.body.listing);
        await newlisting.save();
        req.flash("success","new listing created!");
        res.redirect('/listings');
    })
);

// New Route 
router.get('/new', (req, res) => {
    res.render('./listings/new.ejs');
});

// Show Route (Read)
router.get('/:id',wrapAsync( async (req, res) => {
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId).populate("reviews");
    if(!listing){
        req.flash("error","Listing you requested does not exist!");
        res.redirect('/listings');
    }
    res.render('./listings/show.ejs', { listing });
}));



// Edit Route
router.get('/:id/edit',wrapAsync( async(req,res)=>{
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId);
     if(!listing){
        req.flash("error","Listing you requested does not exist!");
        res.redirect('/listings');
    }
    res.render('listings/edit.ejs',{listing});
}));

//Update Route
router.put('/:id',wrapAsync(async(req,res)=>{
     if(!req.body.listing){
      throw  new ExpressError(400,"Send valid data for listing");
    }
    let { id }  = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    req.flash("success","listing Updated!");
    res.redirect(`/listings/${id}`);
}));

// Delete Route
router.delete('/:id',wrapAsync(async(req,res)=>{
    let{id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","listing deleted");
    res.redirect('/listings');
}));

module.exports = router;
