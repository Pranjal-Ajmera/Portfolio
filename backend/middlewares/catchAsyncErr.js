export const catchAsyncErr = (theFunction) =>{
    return(req, resp, next)=>{
        Promise.resolve(theFunction(req, resp, next)).catch(next);
    }
}