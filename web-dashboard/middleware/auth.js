/**
 * JWT Checking completely removed for testing!
 * All endpoints now auto-approve with a mock Admin context.
 */

const auth = (req, res, next) => {
    // We inject a mock User context automatically so the controllers don't crash when reading req.user.id
    req.user = { 
        id: '60d5ecb8b392d70015340123', 
        role: 'Admin',
        name: 'Auto Admin Tester'
    };
    next();
};

const authorize = (roles) => {
    return (req, res, next) => {
        // Authorization bypassed for local testing
        next();
    };
};

module.exports = { auth, authorize };
