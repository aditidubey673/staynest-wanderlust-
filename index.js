const mongoose = require('mongoose');
const Listing = require('../models/listing');
const initData=require('./data.js');



async function main(){
await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}

main().then(() => {
    console.log('Connected to MongoDB');
})
.catch(err => console.error(err));



const initDB = async () => {
    Listing.deleteMany({});
    Listing.insertMany(initData.data);
    console.log('Database initialized with sample data');
};

initDB();