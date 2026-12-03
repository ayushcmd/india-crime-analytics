const mongoose = require('mongoose');
const nonnegativeInteger={validator:value=>Number.isSafeInteger(value)&&value>=0,message:'count must be a nonnegative safe integer'};
const positivePopulation={validator:value=>value==null||(Number.isSafeInteger(value)&&value>0),message:'population must be a positive safe integer or null'};
const crimeSchema = new mongoose.Schema({
 state:{type:String,required:true,trim:true,maxlength:100,index:true},
 stateCode:{type:String,trim:true,maxlength:10},
 year:{type:Number,required:true,index:true,min:1900,max:2100,validate:Number.isInteger},
 category:{type:String,required:true,trim:true,maxlength:100,index:true},
 count:{type:Number,required:true,validate:nonnegativeInteger},
 population:{type:Number,default:null,validate:positivePopulation},
 crimeRate:{type:Number,default:null,min:0,validate:{validator:v=>v==null||Number.isFinite(v),message:'rate must be finite'}},
 dataKind:{type:String,enum:['synthetic-demo','unverified','verified'],default:'unverified'},
 datasetVersion:{type:String,trim:true,maxlength:100},
 createdAt:{type:Date,default:Date.now}
});
// Do not create a unique index automatically on the unknown production dataset.
// First audit canonical keys and reconcile duplicates (issue #16).
crimeSchema.pre('validate',function(){
 this.crimeRate=Number.isSafeInteger(this.count)&&this.count>=0&&Number.isSafeInteger(this.population)&&this.population>0?Math.round(this.count/this.population*100000*100)/100:null;
});
module.exports=mongoose.model('Crime',crimeSchema);
