




export const validation = (schema)=> {

    return async(req , res , next ) => {  

        console.log(req.body);
        
        let errDetails = []
        for (const key of Object.keys(schema)) {



            const {error} =  schema[key].validate(req[key] , { abortEarly: false }) 

            if(error) 
            { 
                error.details.forEach(element => { 
                    errDetails.push({
                        key , 
                        path : element.path[0], 
                        message : element.message
                    })
                    
                });
            }   
            
        }
        if(errDetails?.length)
        {
                return res.status(400).json({ message :"validation error" , error : errDetails})
        }
        next()   

    }
}   