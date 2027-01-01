const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride=require('method-override');
const ejsMate=require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const listing = require('./routes/listing.js');
const review = require('./routes/review.js');
const session = require('express-session');
const flash = require('connect-flash');

const sessionOptions ={
    secret:"mySuperSecret",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires: Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly:true 
    },
}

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

app.use(session(sessionOptions));
app.use(flash());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

app.use("/listings",listing);
app.use('/listings/:id/reviews',review);


app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err,req,res,next)=>{
   let {statusCode=500,message="Something went wrong"}=err;
   res.status(statusCode).render('listings/error.ejs',{message});
//    res.status(statusCode).send(message);
});