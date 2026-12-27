const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing');
const path = require('path');
const methodOverride=require('method-override');
const ejsMate=require('ejs-mate');
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema}=require("./schema.js");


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
        throw new ExpressError(400,error);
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
app.get('/listings', wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render('./listings/index.ejs', { listings: allListings });
}));

// Create Route (Create)
app.get('/listings/new', (req, res) => {
    res.render('./listings/new.ejs');
});


// Sow Route (Read)
app.get('/listings/:id',wrapAsync( async (req, res) => {
    const listingId = req.params.id;
    const listing = await Listing.findById(listingId);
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

app.delete('/listings/:id',wrapAsync(async(req,res)=>{
    let{id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect('/listings');
}));

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err,req,res,next)=>{
   let {statusCode=500,message="Something went wrong"}=err;
   res.status(statusCode).render('listings/error.ejs',{message});
//    res.status(statusCode).send(message);
});