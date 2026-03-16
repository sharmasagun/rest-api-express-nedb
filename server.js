const express = require('express'),     // load express module
      nedb = require("nedb-promises");  // load nedb module

const app = express(),                  // init app
      db = nedb.create('mydb.jsonl');   // init db

app.use(express.static('public'));      // enable static routing
app.use(express.json());                // enable JSON req/res

app.post('/data',(req,res)=>{
     // store data, return id
     db.insert(req.body)
     .then(doc=>res.send(doc))
    .catch(error=>res.send({error}));
});

app.get('/data',(req,res)=>{
    let query ={};
    if (req.query.q){
        try{
            query = JSON.parse(req.query.q);
        } catch (e) {
            return res.send({error: 'Invalid JSON query parameter'});
        }
    }
    db.find(query)
    .then(docs=>res.send(docs))
    .catch(error=>res.send({error}));
});

app.patch('/data/:id',(req,res)=>{
     // update doc with given id
     db.update(
        {_id: req.params.id},       // find doc with given :id
        { $set: req.body }          // update it with new data
    ).then(result=>res.send({result}))
    .catch(error=>res.send({error}));

});

app.put('/data/:id',(req,res)=>{    
    // replace doc with given id
    db.update(
        {_id:req.params.id},        // find doc with given :id
        req.body                    // replace it with new data
    ).then(result=>res.send({result}))
    .catch(error=>res.send({error}));
});


app.delete('/data/:id',(req,res)=>{
     // delete doc with given id
     db.remove({_id: req.params.id})  //   remove matching doc
    .then(result=>res.send({result}))
    .catch(error=>res.send({error}));
});

app.listen(3000,()=>console.log('Server running on http://localhost:3000'));
