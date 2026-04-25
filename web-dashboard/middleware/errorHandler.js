const errorHandler = (err, req, res, next) => {
    console.error(`[${new Date().toISOString()}] [ERROR] [EXPRESS] ${err.stack}`);
    
    // Mongoose bad object ID
    if (err.name === 'CastError') {
        return res.status(400).json({ error: `Resource not found with ID of ${err.value}` });
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        return res.status(400).json({ error: 'Duplicate field value entered' });
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message);
        return res.status(400).json({ error: message.join(', ') });
    }

    res.status(err.statusCode || 500).json({
        success: false,
        error: err.message || 'Internal Server Error'
    });
};

module.exports = errorHandler;
