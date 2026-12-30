const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing');
const path = require('path');
const methodOverride=require('method-override');
const ejsMate=require('ejs-mate');
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema ,reviewSchema}=require("./schema.js");
const Review = require('./models/review.js');


app.use(methodOverride('_method'));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

async function main(){
await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}

main().then(() => {
    console.log('Connected to MongoDB');
})
.catch(err => console.error(err));

app.get('/', (req, res) => {
    res.send('I am root');
});


const validateListing=(req,res,next)=>{
   let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(',');
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
    
}

const validateReview=(req,res,next)=>{
   let {error}=reviewSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(',');
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
    
}
// 

// app.get('/testlisting', async (req, res) => {
//     const listing = new Listing({
//         title: 'Beautiful Beach House',
//         description: 'A stunning beach house with breathtaking views of the ocean.',
//         image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8dHJhdmVsJTIwc2NlbmVyeXxlbnwwfHwwfHx8&auto=format&fit=crop&w=500&q=60',
//         price: 250,
//         location: 'Malibu, California',
//         country: 'USA'
//     });
//     await listing.save();
//     console.log('Listing created successfully');
//     res.send('Listing created successfully');
// });


app.listen(8080,()=>{
    console.log('Server is running on port 8080');
});

//Index Route
app.post('/listings',
    validateListing,
    wrapAsync(async (req, res) => {
        let newlisting = new Listing(req.body.listing);

        await newlisting.save();

        res.redirect('/listings');
    })
);

// Create Route (Create)
app.get('/listings/new', (req, res) => {
    res.render('./listings/new.ejs');
});


// Show Route (Read)
app.get('/listings/:id',wrapAsync( async (req, res) => {
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId).populate("reviews");
    res.render('./listings/show.ejs', { listing });
}));


//New
// app.post('/listings', async(req,res)=>{
//     let newlisting =new Listing(req.body.listing);
//     await newlisting.save();
//     res.redirect('listings');
// });

app.post('/listings',wrapAsync( async (req, res) => {
    
   
    let newlisting = new Listing(req.body.listing);

    await newlisting.save();

    res.redirect('/listings');
}));

app.get('/listings/:id/edit',wrapAsync( async(req,res)=>{
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId);
    res.render('listings/edit.ejs',{listing});
}));

app.put('/listings/:id',wrapAsync(async(req,res)=>{

     if(!req.body.listing){
      throw  new ExpressError(400,"Send valid data for listing");
    }
    let { id }  = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect(`/listings/${id}`);
}));
// Delete Route
app.delete('/listings/:id',wrapAsync(async(req,res)=>{
    let{id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect('/listings');
}));

// Reviews
// Post review Route

app.post('/listings/:id/reviews',validateReview,wrapAsync(async(req,res)=>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    res.redirect(`/listings/${listing._id}`);
}));

// Delete review Route

app.delete("/listings/:id/reviews/:reviewId",wrapAsync(async(req,res)=>{
    let{id,reviewId}=req.params;

    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
    await Review.findByIdAndDelete(reviewId);
    
    res.redirect(`/listings/${id}`);
}))

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err,req,res,next)=>{
   let {statusCode=500,message="Something went wrong"}=err;
   res.status(statusCode).render('listings/error.ejs',{message});
//    res.status(statusCode).send(message);
});