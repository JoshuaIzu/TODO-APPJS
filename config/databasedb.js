const mongoose = require('mongoose');
const logger = require('./logger'); 

const connectDB = async () => {
    try {
        let mongoUrl = process.env.MONGO_URL;
        const dbName = process.env.DATABASE;
        if (dbName && mongoUrl) {
            // insert DB name before query string if needed
            if (mongoUrl.includes('?')) {
                mongoUrl = mongoUrl.replace('/?', `/${dbName}?`);
            } else if (!/\/[^\/]+$/.test(mongoUrl)) {
                mongoUrl = `${mongoUrl}/${dbName}`;
            }
        }
        const conn = await mongoose.connect(mongoUrl);
        logger.info(`MongoDB Connected: ${conn.connection.host} db:${conn.connection.name}`);
    } catch (err) {
        logger.error(`MongoDB connection error: ${err.message}`);
        process.exit(1);
    }
}
// const connectDB = async () => {
//     try {
//         // Use the MONGO_URI from your .env file
//         const conn = await mongoose.connect(process.env.MONGO_URL);
        
//         logger.info(`MongoDB Connected: ${conn.connection.host}`);
//     } catch (err) {
//         logger.error(`MongoDB connection error: ${err.message}`);
//         // Exit process with failure
//        // process.exit(1);
//     }
// }

module.exports = connectDB;