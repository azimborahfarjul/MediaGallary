import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";


cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API,
  api_secret: process.env.CLOUDNARY_API_SECRET, 
});

interface CloudinaryUploadResult {
  public_id: string;
  [key: string]: unknown;
}


export async function POST(request: NextRequest){
    try{
        const formData = await request.formData();
        const file = formData.get("file");

        if(!(file instanceof File)){
            return NextResponse.json({error: "File not found"}, {status: 400})
        }
        if(!file.type.startsWith("image/")){
            return NextResponse.json({error: "Only image files are supported"}, {status: 400})
        }
        if(file.size > 10 * 1024 * 1024){
            return NextResponse.json({error: "Image must be 10 MB or smaller"}, {status: 400})
        }
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes)

        const result = await new Promise<CloudinaryUploadResult>(
            (resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {folder: "next-cloudinary-uploads"},
                    (error, result)=>{
                        if(error) reject(error);
                        else resolve(result as CloudinaryUploadResult)
                    }
                )
                uploadStream.end(buffer)
            }
        )
        return NextResponse.json({publicId: result.public_id}, {status: 200})
    }catch(error){
        console.log("Upload image failer ", error)
        return NextResponse.json({error: "Upload image failed"}, {status: 500})
    }
}
