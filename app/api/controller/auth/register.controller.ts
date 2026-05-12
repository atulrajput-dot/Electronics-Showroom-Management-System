import { registerService } from "../../service/auth/register.service";

export const registerController = async (req:Request)=>{

    try{

        const { name, email, phone, password } = await req.json();

        if(!name || !email || !phone || !password){
            return new Response(JSON.stringify({message: "All fields are required"}),{
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                },
            }); 
        }

        const user = await registerService({ name, email, phone, password });

        return new Response(JSON.stringify(user),{
            status: 201,
            headers: {
                "Content-Type": "application/json",
            },
        }); 

    }
    catch(error){
        return new Response(JSON.stringify({message: (error as Error).message}),{
            status: 500,
            headers: {
                "Content-Type": "application/json",
            },
        }); 
    }

}
