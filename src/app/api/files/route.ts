import { NextResponse, type NextRequest } from "next/server";
import { PinataSDK } from "pinata";

// Initialize Pinata SDK directly in the API route
const pinataSDK = new PinataSDK({
  pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT || '',
  pinataGateway: process.env.NEXT_PUBLIC_GATEWAY_URL || ''
});

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file: File | null = data.get("file") as unknown as File;
    
    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }
    
    if (!process.env.NEXT_PUBLIC_PINATA_JWT || !process.env.NEXT_PUBLIC_GATEWAY_URL) {
      return NextResponse.json(
        { error: "Pinata configuration missing" },
        { status: 500 }
      );
    }
    
    // Upload file to Pinata
    const { cid } = await pinataSDK.upload.public.file(file);
    
    // Convert CID to a gateway URL
    const url = await pinataSDK.gateways.public.convert(cid);
    
    return NextResponse.json(url, { status: 200 });
  } catch (e) {
    console.error("Error uploading to Pinata:", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
