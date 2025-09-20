function requestLogger(req,res,next)
{
    let details={
        httpMethod: req.method,
        path: req.originalUrl,
        payload: req.body || {},
        when : new Date().toISOString()
    };
    try{
    console.log("==Incoming Request Log ==");
    console.log(JSON.stringify(details,null,2));
        }
    catch(err)
        {
            console.error("Failed to log request:",err);
        }
    next();
}
module.exports=requestLogger;