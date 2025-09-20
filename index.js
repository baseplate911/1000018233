const express=require("express");
const uuid=require("uuid");
const moment=require("moment"); //as moment feels easier

const loggerMiddleware=require("./middlewares/logger");

const app=express();
app.use(express.json());
app.use(loggerMiddleware);

let db={};//quick dirty in memory db
//------------------------------------//
app.post("/shorturls",(req,res)=>{
    const {url,validity,shortcode}=req.body;

    if(!url)
    {
        return res.status(400).json({error:"URL is required"});
    }
    
    const duration=validity?validity:30;

    let code=shortcode?shortcode:uuid.v4().substring(0,6);

    if(db[code])
        {
            return res.status(400).json({error:"Shortcode already exists"});
        }
    const expiryTime =moment().add(duration,"minutes").toISOString();
    db[code]={
        url:url,
        createdAt:new Date().toISOString(),
        expiry:expiryTime,
        clicks:[]
    };
    res.status(201).json({
        shortLink:`http://localhost:3000/${code}`,
        expiry:expiryTime
    });
});

//-----------------------//

app.get("/shorturls/:code", (req, res) => {
    const code = req.params.code;
    const info = db[code];

    if (!info) {
        return res.status(404).json({ error: "Shortcode not found" });
    }

    // maybe later add info about how many unique visitors, etc.
    res.json({
        totalClicks: info.clicks.length,
        originalUrl: info.url,
        createdAt: info.createdAt,
        expiry: info.expiry,
        clicks: info.clicks
    });
});

//-----------------------------------------------//
app.get("/:code",(req,res)=>{
    const code=req.params.code;
    const record=db[code];

    if(!record)
    {
        return res.status(404).json({error:"Invalid shortcode"});
    }

    if(moment().isAfter(moment(record.expiry)))
    {
        return res.status(410).json({error:"Link expired"});
    }

    record.clicks.push({
        timestamp:new Date().toISOString(),
        referrer:req.get("Referrer") || "N/A",
        location:"Unknown"
    });
    res.redirect(record.url);
});

app.listen(3000,()=>{
    console.log("erver is running normally on port 3000");
});

