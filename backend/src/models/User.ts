import { Schema, model, type HydratedDocument } from "mongoose";
import bcrypt from "bcrypt";

export interface IUser {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
    {
        name:{
            type:String,
            required:true,
            trim:true,
            minlength:2
        },

        email:{
            type:String,
            required:true,
            lowercase:true,
            trim:true,
            unique:true,
        },

        password:{
            type:String,
            required:true,
            select:false,
        },
    },
    {
        timestamps:true
    }
)

userSchema.methods.comparePassword = async function (
    candidatePassword:string
):Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password)
}


userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

export type UserDocument = HydratedDocument<IUser>

export const User = model<IUser>("User", userSchema)