



export const create = async ({model ,data})=> {
    return await model.create([data]) 
} 

// =============================find===============================

export const find = async ({model , filter = {} , option = {}} = {}) => 
    { 

const doc =  model.find(filter)
if(option.skip) 
{
    doc.skip(option.skip) 
} 
if(option.limit){
    doc.limit(option.limit) 

} 
return await doc.exec()
}  
// =============================findOne===============================

export const findOne = async ({model , filter = {} , option = {}} = {}) => 
    { 

const doc =  model.findOne(filter)
if(option.skip) 
{
    doc.skip(option.skip) 
} 
if(option.limit){
    doc.limit(option.limit) 

} 
return await doc.exec()
}  
// =============================findById===============================

export const findById = async ({model , id = {} , options = {}} = {}) => 
{ 

const doc =  model.findById(id) 
if(options?.select) {
    doc.select(options.select)
}


return await doc.exec()
}   




//=============================findOneAndUpdate===============================
 
export const findOneAndUpdate = async ({model , filter = {} , updateData = {} , options = {}} = {}) => 
    { 

return await  model.findOneAndUpdate(filter, updateData, {...options ,runValidators:true , new:true  })
 

}  


    
