import type { Request, Response } from "express"
import { User } from "../models/User.js"
import type { RegisterInput } from "../validations/auth.validation.js"

export const register = async ( 
    req: Request<{},{}, RegisterInput>,
    res: Response
): Promise<void> => {
    try {
        const { name, email, password } = req.body

        const existingUser = await User.findOne({email})

        if(existingUser){
            res.status(409).json({
                success: false,
                message: "email is already registered"
            })
            return
        }

        const user = await User.create({
            name,
            email,
            password,
        })

        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
            }

        })

    } catch (error) {
        console.error("error in auth controller")

        res.status(500).json({
            success: false,
            message: "internal server error",
        })
    }
}
