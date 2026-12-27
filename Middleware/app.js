const express = require("express");
const app = express();
const ExpressError = require("./ExpressError");
app.use(express.static("public"));

/*app.use( (req,res,next) => {
   // let{query} = req.query;
    //console.log(query);
    
    
    console.log("Hi, I am  1st middleware");
    next();
    //res.send("middleware finished");
});
app.use( (req,res,next) => {
    console.log("Hi, I am 2nd  middleware");
    next();
    //res.send("middleware finished");
});

*/



  const CheckToken=app.use("/api",(req,res,next)=>{
    let { token }=req.query;
    if(token=="giveaccess")
    {
        next();
    }
    res.send("ACCESS DENIED!");
});




app.get("/api",CheckToken,(req,res)=>
{
    res.send("data");
});

app.use("/random",(req,res,next)=>
{
    console.log(" i am only for random");
    next();
});


/*


//logger-morgan
app.use((req,res,next)  => {
    req.time = new Date(Date.now()).toString();
console.log(req.method,req.hostname,req.path , req.time);
next();

});
*/
app.get("/", (req, res) => {
    res.send("Hi, I am root.");
});

app.get("/random", (req, res) => {
    res.send("this is a random page");
});

app.get("/err",(req,res)=>
{
    abcd=abcd;
});


app.use((err,req,res,next)=>{
    console.log("ERROR");
next(err);
});


//404 not found
app.use((req,res)=>{
    res.status(404).send("page not found !");

});

app.listen(8080, () => {
    console.log("server listening to port 8080");
});